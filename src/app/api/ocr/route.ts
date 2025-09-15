import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { image } = body;

    if (!image) {
      return NextResponse.json(
        { error: 'Image data is required' },
        { status: 400 }
      );
    }

    // For V0, return mock OCR data
    // In production, you would integrate Tesseract.js or Google Vision API here
    const mockOcrText = "Augmentin 625mg Tablet\nTake 1 tablet twice daily\nCrocin 500mg\nFor fever and pain";

    return NextResponse.json({
      success: true,
      extracted_text: mockOcrText,
      confidence: 0.85
    });

  } catch (error) {
    console.error('Error in OCR API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}