export interface Medicine {
  id: number;
  brand_name: string;
  generic_name: string;
  strength: string;
  form: string;
  jan_aushadhi_price: number;
  sample_branded_price: number;
  sources: string[];
  notes: string;
  interactions?: string[];
}

export interface UserHistory {
  id: number;
  user_id?: string;
  query_text: string;
  detected_items: string[];
  timestamp: Date;
  saved: boolean;
}

export interface Store {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  type: 'jan_aushadhi' | 'pharmacy';
  stock?: string[];
}

export interface ParseRequest {
  type: 'text' | 'image' | 'voice';
  payload: string;
}

export interface MatchRequest {
  items: string[];
}

export interface ExplainRequest {
  brand: string;
  generic: string;
  language: 'en' | 'hi' | 'mr';
}

export interface MedicineMatch {
  brand: string;
  generic: string;
  dosage: string;
  confidence: number;
  jan_price: number;
  branded_price_example: number;
  explanation: string;
}