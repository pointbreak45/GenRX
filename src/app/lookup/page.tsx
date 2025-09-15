'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Camera, Mic, Upload, X } from 'lucide-react';
import { OCRService, VoiceService } from '@/lib/multimedia';

export default function LookupPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const mode = searchParams.get('mode') || 'text';
  
  const [textInput, setTextInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [voiceSupported, setVoiceSupported] = useState(false);

  useEffect(() => {
    // Initialize voice service
    const supported = VoiceService.initialize();
    setVoiceSupported(supported);
  }, []);

  const handleTextSubmit = async () => {
    if (!textInput.trim()) return;
    
    setIsProcessing(true);
    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'text', payload: textInput }),
      });
      
      const data = await response.json();
      if (data.success) {
        // Redirect to results page with the detected medicines
        const params = new URLSearchParams({
          medicines: JSON.stringify(data.medicine_candidates)
        });
        router.push(`/results?${params.toString()}`);
      }
    } catch (error) {
      console.error('Error processing text:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploadedImage(file);
    setIsProcessing(true);
    setOcrProgress(0);
    
    try {
      // Use OCR service to extract text
      const { text, confidence } = await OCRService.extractTextFromImage(
        file,
        (progress) => setOcrProgress(progress)
      );

      if (confidence > 0.3) {
        const response = await fetch('/api/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'text', payload: text }),
        });
        
        const data = await response.json();
        if (data.success) {
          const params = new URLSearchParams({
            medicines: JSON.stringify(data.medicine_candidates)
          });
          router.push(`/results?${params.toString()}`);
        }
      } else {
        alert('Could not extract clear text from image. Please try with a clearer photo.');
      }
    } catch (error) {
      console.error('Error processing image:', error);
      alert('Error processing image. Please try again.');
    } finally {
      setIsProcessing(false);
      setOcrProgress(0);
    }
  };

  const startVoiceRecording = async () => {
    if (!voiceSupported) {
      alert('Speech recognition not supported in this browser');
      return;
    }

    try {
      setIsRecording(true);
      const result = await VoiceService.startRecording();
      
      setTextInput(result.transcript);
      setIsProcessing(true);
      
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'voice', payload: result.transcript }),
      });
      
      const data = await response.json();
      if (data.success) {
        const params = new URLSearchParams({
          medicines: JSON.stringify(data.medicine_candidates)
        });
        router.push(`/results?${params.toString()}`);
      }
    } catch (error) {
      console.error('Error with voice recognition:', error);
      alert('Error with voice recognition. Please try again.');
    } finally {
      setIsRecording(false);
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/')}
                className="text-2xl font-bold text-primary"
              >
                GenRx
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Find Your Medicine
          </h1>
          <p className="text-lg text-gray-600">
            Choose how you'd like to search for generic alternatives
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-8">
          <button
            onClick={() => router.push('/lookup?mode=text')}
            className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md transition-colors ${
              mode === 'text'
                ? 'bg-white text-primary shadow'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Search className="w-5 h-5 mr-2" />
            Text
          </button>
          <button
            onClick={() => router.push('/lookup?mode=camera')}
            className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md transition-colors ${
              mode === 'camera'
                ? 'bg-white text-primary shadow'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Camera className="w-5 h-5 mr-2" />
            Photo
          </button>
          <button
            onClick={() => router.push('/lookup?mode=voice')}
            className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md transition-colors ${
              mode === 'voice'
                ? 'bg-white text-primary shadow'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Mic className="w-5 h-5 mr-2" />
            Voice
          </button>
        </div>

        {/* Content based on mode */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {mode === 'text' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter medicine name(s)
              </label>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="e.g., Augmentin 625, Crocin, Pantop..."
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={4}
              />
              <button
                onClick={handleTextSubmit}
                disabled={isProcessing || !textInput.trim()}
                className="w-full mt-4 bg-primary text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Find Generics'}
              </button>
            </div>
          )}

          {mode === 'camera' && (
            <div>
              <div className="text-center">
                {!uploadedImage ? (
                  <div>
                    <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-lg text-gray-600 mb-4">
                      Upload a photo of your prescription or medicine
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="bg-primary text-white py-3 px-6 rounded-md hover:bg-blue-700 cursor-pointer inline-block"
                    >
                      Choose Photo
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="relative inline-block">
                      <img
                        src={URL.createObjectURL(uploadedImage)}
                        alt="Uploaded prescription"
                        className="max-w-full h-64 object-contain rounded-lg"
                      />
                      <button
                        onClick={() => setUploadedImage(null)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {isProcessing && (
                      <div className="mt-4">
                        <p className="text-gray-600 mb-2">Processing image...</p>
                        {ocrProgress > 0 && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${ocrProgress * 100}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'voice' && (
            <div className="text-center">
              <Mic className={`w-16 h-16 mx-auto mb-4 ${isRecording ? 'text-red-500' : 'text-gray-400'}`} />
              <p className="text-lg text-gray-600 mb-4">
                {!voiceSupported
                  ? 'Voice recognition not supported in this browser'
                  : isRecording
                  ? 'Listening... Speak the medicine name'
                  : 'Click to speak the medicine name'
                }
              </p>
              {textInput && (
                <div className="mb-4 p-3 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-600">Detected:</p>
                  <p className="font-medium">{textInput}</p>
                </div>
              )}
              <button
                onClick={startVoiceRecording}
                disabled={!voiceSupported || isRecording || isProcessing}
                className={`py-3 px-6 rounded-md font-medium ${
                  !voiceSupported
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isRecording
                    ? 'bg-red-500 text-white'
                    : 'bg-primary text-white hover:bg-blue-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {!voiceSupported
                  ? 'Not Supported'
                  : isRecording
                  ? 'Recording...'
                  : isProcessing
                  ? 'Processing...'
                  : 'Start Recording'
                }
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}