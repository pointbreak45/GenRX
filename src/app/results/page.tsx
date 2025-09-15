'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { MapPin, Share, Save, Info, ArrowLeft, X } from 'lucide-react';
import { MedicineMatch } from '@/types';

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [matches, setMatches] = useState<MedicineMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<MedicineMatch | null>(null);
  const [explanation, setExplanation] = useState('');

  useEffect(() => {
    const medicinesParam = searchParams.get('medicines');
    if (medicinesParam) {
      try {
        const medicines = JSON.parse(medicinesParam);
        fetchMatches(medicines);
      } catch (error) {
        console.error('Error parsing medicines:', error);
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, [searchParams]);

  const fetchMatches = async (medicines: string[]) => {
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: medicines }),
      });
      
      const data = await response.json();
      if (data.success) {
        setMatches(data.matches);
      }
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchExplanation = async (match: MedicineMatch) => {
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: match.brand,
          generic: match.generic,
          language: 'en'
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        setExplanation(data.explanation);
        setSelectedMatch(match);
      }
    } catch (error) {
      console.error('Error fetching explanation:', error);
    }
  };

  const getSavingsPercentage = (branded: number, generic: number) => {
    if (branded === 0) return 0;
    return Math.round(((branded - generic) / branded) * 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Finding generic alternatives...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-4 p-2 hover:bg-gray-100 rounded-md"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-primary">GenRx</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Results
          </h1>
          <p className="text-lg text-gray-600">
            Found {matches.length} medicine{matches.length !== 1 ? 's' : ''} with generic alternatives
          </p>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {matches.map((match, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 mr-3">
                      {match.brand}
                    </h3>
                    {match.confidence > 0.8 && (
                      <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">
                        High Match
                      </span>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-4">
                    <p><span className="font-medium">Generic:</span> {match.generic}</p>
                    <p><span className="font-medium">Dosage:</span> {match.dosage}</p>
                  </div>

                  {match.jan_price > 0 && match.branded_price_example > 0 && (
                    <div className="bg-green-50 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Cost Comparison</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Branded Price</p>
                          <p className="text-xl font-bold text-red-600">₹{match.branded_price_example}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Jan Aushadhi Price</p>
                          <p className="text-xl font-bold text-green-600">₹{match.jan_price}</p>
                        </div>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-green-700">
                          Save {getSavingsPercentage(match.branded_price_example, match.jan_price)}% 
                          (₹{match.branded_price_example - match.jan_price})
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-gray-700 mb-4">{match.explanation}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={() => router.push(`/stores?medicine=${encodeURIComponent(match.generic)}`)}
                  className="flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Find Stores
                </button>
                
                <button
                  onClick={() => fetchExplanation(match)}
                  className="flex items-center px-4 py-2 bg-secondary text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  <Info className="w-4 h-4 mr-2" />
                  Detailed Info
                </button>
                
                <button className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </button>
                
                <button className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Safety Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex">
            <Info className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-800 mb-1">Important Disclaimer</h4>
              <p className="text-sm text-yellow-700">
                Always consult your doctor before switching medicines. GenRx provides information only 
                and should not replace professional medical advice. Generic medicines contain the same 
                active ingredients as branded medicines but may have different inactive ingredients.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Explanation Modal */}
      {selectedMatch && explanation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                About {selectedMatch.brand} → {selectedMatch.generic}
              </h3>
              <button
                onClick={() => {
                  setSelectedMatch(null);
                  setExplanation('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-gray-700 mb-4">{explanation}</p>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setSelectedMatch(null);
                  setExplanation('');
                }}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}