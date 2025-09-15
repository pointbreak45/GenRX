# GenRx - AI-Powered Generic Medicine Recommender

## Overview

GenRx is a mobile-first web application that helps users find generic alternatives to branded medicines, providing cost comparisons and nearby pharmacy locations. The app uses AI to process medicine names through text, image (OCR), or voice input and suggests affordable generic equivalents.

## Features

### Core Functionality
- **Multi-input Medicine Recognition**: Text, photo OCR, and voice input
- **Generic Medicine Matching**: AI-powered matching with local database
- **Cost Comparison**: Real-time price comparison between branded and generic medicines
- **Store Locator**: Find nearby Jan Aushadhi stores and pharmacies
- **Multilingual Support**: English, Hindi, and Marathi explanations
- **Safety Information**: Medical disclaimers and drug interaction warnings

### Technical Features
- **Mobile-first Responsive Design**: Optimized for smartphones and tablets
- **Offline-capable**: Local database with seed data for core functionality
- **AI Integration**: Google Gemini API for text processing and explanations
- **OCR Processing**: Tesseract.js for prescription image text extraction
- **Voice Recognition**: Web Speech API for voice-to-text conversion
- **Real-time Search**: Instant medicine name suggestions and matching

## Technology Stack

### Frontend
- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS for responsive design
- **Icons**: Lucide React for consistent iconography
- **OCR**: Tesseract.js for client-side text extraction
- **Voice**: Web Speech API for speech recognition

### Backend
- **API Routes**: Next.js API routes for serverless functions
- **Database**: SQLite with Better-SQLite3 for local data storage
- **AI Integration**: Google Gemini API for text generation and analysis
- **Data Processing**: Server-side medicine matching and explanation generation

### Database Schema
```sql
-- Medicines table
CREATE TABLE medicines (
  id INTEGER PRIMARY KEY,
  brand_name TEXT NOT NULL,
  generic_name TEXT NOT NULL,
  strength TEXT NOT NULL,
  form TEXT NOT NULL,
  jan_aushadhi_price REAL NOT NULL,
  sample_branded_price REAL NOT NULL,
  sources TEXT NOT NULL,
  notes TEXT,
  interactions TEXT
);

-- Stores table
CREATE TABLE stores (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  phone TEXT,
  type TEXT CHECK (type IN ('jan_aushadhi', 'pharmacy')),
  stock TEXT
);
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd GenRx
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   DATABASE_URL=./data/genrx.db
   ```

4. **Initialize the database**
   ```bash
   npm run build
   npm run start
   ```
   
   The database will be automatically seeded on the first API call.

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   Navigate to `http://localhost:3000` in your browser.

## API Endpoints

### POST `/api/parse`
Parse medicine names from text, image, or voice input.
```json
{
  \"type\": \"text|image|voice\",
  \"payload\": \"input data\"
}
```

### POST `/api/match`
Match medicine names to generic equivalents.
```json
{
  \"items\": [\"Medicine1\", \"Medicine2\"]
}
```

### POST `/api/explain`
Get detailed explanation of generic equivalence.
```json
{
  \"brand\": \"Brand Name\",
  \"generic\": \"Generic Name\",
  \"language\": \"en|hi|mr\"
}
```

### GET `/api/stores`
Find nearby pharmacies and Jan Aushadhi stores.
```
?lat=28.6139&lng=77.2090&radius=50&limit=10&q=search_term
```

## User Flow

1. **Landing Page**: User selects input method (text, photo, or voice)
2. **Input Processing**: App extracts medicine names using appropriate method
3. **Medicine Matching**: System finds generic equivalents in database or via AI
4. **Results Display**: Shows cost comparisons, explanations, and store locations
5. **Store Locator**: Users can find nearby pharmacies with stock information

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
npm run build
npm run start
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

GenRx is an informational tool and should not replace professional medical advice. Always consult with a healthcare provider before making changes to your medication regimen. The application provides general information about generic medicine equivalents but does not account for individual medical conditions, allergies, or drug interactions.

## Support

For support, please open an issue on GitHub or contact the development team.

---

**GenRx - Smart Medicine, Smart Savings**"# GenRX" 
