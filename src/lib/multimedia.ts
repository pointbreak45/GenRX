'use client';

import Tesseract from 'tesseract.js';

export class OCRService {
  static async extractTextFromImage(
    imageFile: File | string,
    onProgress?: (progress: number) => void
  ): Promise<{ text: string; confidence: number }> {
    try {
      const worker = await Tesseract.createWorker({
        logger: (m) => {
          if (m.status === 'recognizing text' && onProgress) {
            onProgress(m.progress);
          }
        }
      });

      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      // Set OCR parameters for better medicine recognition
      await worker.setParameters({
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .-+',
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
      });

      const { data } = await worker.recognize(imageFile);
      await worker.terminate();

      return {
        text: data.text.trim(),
        confidence: data.confidence / 100
      };
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  static async preprocessImage(imageFile: File): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        try {
          // Set canvas size
          canvas.width = img.width;
          canvas.height = img.height;

          if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
          }

          // Draw image
          ctx.drawImage(img, 0, 0);

          // Apply basic image processing
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          // Convert to grayscale and increase contrast
          for (let i = 0; i < data.length; i += 4) {
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            const contrast = 1.5; // Increase contrast
            const enhanced = Math.min(255, Math.max(0, (gray - 128) * contrast + 128));
            
            data[i] = enhanced;     // Red
            data[i + 1] = enhanced; // Green
            data[i + 2] = enhanced; // Blue
          }

          ctx.putImageData(imageData, 0, 0);

          // Convert canvas to blob
          canvas.toBlob((blob) => {
            if (blob) {
              const processedFile = new File([blob], imageFile.name, {
                type: 'image/png',
                lastModified: Date.now()
              });
              resolve(processedFile);
            } else {
              reject(new Error('Failed to process image'));
            }
          }, 'image/png');
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(imageFile);
    });
  }
}

export class VoiceService {
  private static recognition: any = null;
  private static isSupported = false;

  static initialize() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = 
        (window as any).SpeechRecognition || 
        (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.isSupported = true;
        
        // Configure recognition
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-IN';
        this.recognition.maxAlternatives = 3;
      }
    }
    return this.isSupported;
  }

  static isVoiceSupported(): boolean {
    return this.isSupported;
  }

  static startRecording(): Promise<{
    transcript: string;
    confidence: number;
    alternatives: string[];
  }> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech recognition not supported'));
        return;
      }

      this.recognition.onresult = (event: any) => {
        const result = event.results[0];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence;
        
        const alternatives = Array.from(result)
          .map((alt: any) => alt.transcript)
          .filter((text: string) => text !== transcript);

        resolve({
          transcript: transcript.trim(),
          confidence,
          alternatives
        });
      };

      this.recognition.onerror = (event: any) => {
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      this.recognition.onend = () => {
        // Recognition ended
      };

      try {
        this.recognition.start();
      } catch (error) {
        reject(error);
      }
    });
  }

  static stopRecording() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }
}

// Text-to-Speech Service
export class TTSService {
  private static synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  static speak(text: string, language: string = 'en-US'): void {
    if (!this.synth) {
      console.warn('Text-to-speech not supported');
      return;
    }

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;

    this.synth.speak(utterance);
  }

  static stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  static getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }
}