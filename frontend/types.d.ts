/**
 * Global Type Definitions for AI Order & Complaint System
 * strictly zero 'any' usage
 */

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price?: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  total_price: number;
  created_at: string;
}

export interface Complaint {
  id: string;
  ticket_id: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audio_url?: string;
  typing_duration_ms?: number;
  timestamp: string;
}

export interface ChatState {
  messages: Message[];
  session_id: string;
  is_loading: boolean;
  order_items: OrderItem[];
}

export interface AuthState {
  user: {
    id: string;
    email: string;
    full_name: string;
  } | null;
  token: string | null;
}



// Web Speech API Global Declarations
declare global {
  interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message: string;
  }

  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
    onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
    onend: ((this: SpeechRecognition, ev: Event) => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
  }

  interface SpeechRecognitionConstructor {
    new(): SpeechRecognition;
  }

  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}