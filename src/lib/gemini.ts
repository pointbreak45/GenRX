import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

export class GeminiService {
  static async extractMedicineNames(text: string): Promise<string[]> {
    const prompt = `
    Extract medicine names from the following text. Return only the medicine names as a JSON array.
    Focus on brand names and generic names. Ignore dosages, instructions, and other text.
    
    Text: "${text}"
    
    Return format: ["Medicine1", "Medicine2", ...]
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text_response = response.text();
      
      // Parse JSON response
      const medicineNames = JSON.parse(text_response.replace(/```json|```/g, '').trim());
      return Array.isArray(medicineNames) ? medicineNames : [];
    } catch (error) {
      console.error('Error extracting medicine names:', error);
      return [];
    }
  }

  static async findGenericEquivalent(brandName: string): Promise<{
    generic: string;
    confidence: number;
    explanation: string;
  } | null> {
    const prompt = `
    For the medicine "${brandName}", provide:
    1. The generic/active ingredient name
    2. Confidence level (0-1)
    3. Brief explanation of what this medicine treats
    
    Return as JSON:
    {
      "generic": "generic name",
      "confidence": 0.95,
      "explanation": "brief explanation"
    }
    
    If you're not sure about the medicine, return confidence < 0.5
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text_response = response.text();
      
      const data = JSON.parse(text_response.replace(/```json|```/g, '').trim());
      return data;
    } catch (error) {
      console.error('Error finding generic equivalent:', error);
      return null;
    }
  }

  static async explainGenericEquivalence(
    brand: string,
    generic: string,
    language: 'en' | 'hi' | 'mr' = 'en'
  ): Promise<string> {
    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      mr: 'Marathi'
    };

    const prompt = `
    Explain in simple ${languageMap[language]} why "${generic}" is equivalent to "${brand}".
    Keep it under 200 characters. Focus on:
    - Same active ingredient
    - Same effectiveness
    - Cost savings
    - Safety assurance
    
    Make it consumer-friendly and reassuring.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error explaining equivalence:', error);
      return language === 'en' 
        ? 'Both medicines contain the same active ingredient and work equally well.'
        : 'दोनों दवाओं में समान सक्रिय तत्व हैं और समान रूप से प्रभावी हैं।';
    }
  }

  static async generateSafetyDisclaimer(language: 'en' | 'hi' | 'mr' = 'en'): Promise<string> {
    const disclaimers = {
      en: 'Always consult your doctor before switching medicines. GenRx provides information only.',
      hi: 'दवा बदलने से पहले हमेशा अपने डॉक्टर से सलाह लें। GenRx केवल जानकारी प्रदान करता है।',
      mr: 'औषध बदलण्यापूर्वी नेहमी आपल्या डॉक्टरांशी सल्ला घ्या. GenRx फक्त माहिती प्रदान करते.'
    };

    return disclaimers[language];
  }
}