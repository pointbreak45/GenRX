import { NextRequest, NextResponse } from 'next/server';
import { GeminiService } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { brand, generic, language = 'en' } = body;

    if (!brand || !generic) {
      return NextResponse.json(
        { error: 'Brand and generic names are required' },
        { status: 400 }
      );
    }

    if (!['en', 'hi', 'mr'].includes(language)) {
      return NextResponse.json(
        { error: 'Language must be en, hi, or mr' },
        { status: 400 }
      );
    }

    const explanation = await GeminiService.explainGenericEquivalence(
      brand,
      generic,
      language as 'en' | 'hi' | 'mr'
    );

    const disclaimer = await GeminiService.generateSafetyDisclaimer(
      language as 'en' | 'hi' | 'mr'
    );

    return NextResponse.json({
      success: true,
      explanation,
      disclaimer,
      language
    });

  } catch (error) {
    console.error('Error in explain API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}