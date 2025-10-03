export interface AnalysisReport {
  sentiment: string;
  clarityOfAction: string;
  potentialAmbiguities: string;
}

export interface RefinementSettings {
  formality: number; // -2 (muito informal) a 2 (muito formal)
  conciseness: number; // -2 (muito detalhado) a 2 (muito conciso)
  emojiLevel: number; // 0 for none, 1 for moderate
}

export interface Intent {
    recipient: string;
    objective: string;
    context: string;
    recipientPersonality: {
        formality: number; // -2 (casual) a 2 (formal)
        directness: number; // -2 (diplomático) a 2 (direto)
        humor: number; // -2 (sério) a 2 (bem-humorado)
    }
}

export type MessageLength = 'Curto' | 'Médio' | 'Longo';

export interface HistoryItem {
  id: string;
  timestamp: string; // ISO string for easy serialization
  summary: string;
  fullText: string;
  intent: Intent;
  tone: string;
  channel: string;
  length: MessageLength;
}
