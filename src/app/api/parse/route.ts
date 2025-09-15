import { NextRequest, NextResponse } from 'next/server';
import { GeminiService } from '@/lib/gemini';
import { seedDatabase } from '@/lib/seed';

// Initialize database on first API call
let dbInitialized = false;
if (!dbInitialized) {
  seedDatabase();
  dbInitialized = true;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, payload } = body;

    if (!type || !payload) {
      return NextResponse.json(
        { error: 'Type and payload are required' },
        { status: 400 }
      );
    }

    let extractedText = '';
    let medicineNames: string[] = [];

    switch (type) {
      case 'text':
        extractedText = payload;
        medicineNames = await GeminiService.extractMedicineNames(extractedText);
        break;

      case 'image':
        // For now, return mock data for image processing
        // In a real implementation, you would process the base64 image with OCR
        extractedText = 'Sample extracted text from image';
        medicineNames = ['Augmentin 625', 'Crocin'];
        break;

      case 'voice':
        // For now, return the voice transcript as-is
        extractedText = payload;
        medicineNames = await GeminiService.extractMedicineNames(extractedText);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid type. Must be text, image, or voice' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      extracted_text: extractedText,
      medicine_candidates: medicineNames,
      type
    });

  } catch (error) {
    console.error('Error in parse API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}