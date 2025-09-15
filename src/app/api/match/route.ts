import { NextRequest, NextResponse } from 'next/server';
import { medicineQueries } from '@/lib/database';
import { GeminiService } from '@/lib/gemini';
import { MedicineMatch } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items } = body;

    if (!items || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Items array is required' },
        { status: 400 }
      );
    }

    const matches: MedicineMatch[] = [];

    for (const item of items) {
      try {
        // First, try to find exact match in database
        const dbMatches = medicineQueries.searchByName.all(`%${item}%`, `%${item}%`);
        
        if (dbMatches.length > 0) {
          const medicine = dbMatches[0] as any;
          matches.push({
            brand: medicine.brand_name,
            generic: medicine.generic_name,
            dosage: `${medicine.strength} ${medicine.form}`,
            confidence: 0.95,
            jan_price: medicine.jan_aushadhi_price,
            branded_price_example: medicine.sample_branded_price,
            explanation: medicine.notes || 'Generic equivalent available'
          });
        } else {
          // If not found in database, use Gemini to find generic
          const geminiResult = await GeminiService.findGenericEquivalent(item);
          
          if (geminiResult && geminiResult.confidence > 0.5) {
            matches.push({
              brand: item,
              generic: geminiResult.generic,
              dosage: 'Unknown',
              confidence: geminiResult.confidence,
              jan_price: 0, // Unknown
              branded_price_example: 0, // Unknown
              explanation: geminiResult.explanation
            });
          } else {
            // No match found
            matches.push({
              brand: item,
              generic: 'Not found',
              dosage: 'Unknown',
              confidence: 0,
              jan_price: 0,
              branded_price_example: 0,
              explanation: 'No generic equivalent found in our database'
            });
          }
        }
      } catch (error) {
        console.error(`Error processing item ${item}:`, error);
        matches.push({
          brand: item,
          generic: 'Error',
          dosage: 'Unknown',
          confidence: 0,
          jan_price: 0,
          branded_price_example: 0,
          explanation: 'Error processing this medicine'
        });
      }
    }

    return NextResponse.json({
      success: true,
      matches
    });

  } catch (error) {
    console.error('Error in match API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}