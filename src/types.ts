export interface Guest {
  name: string;
  relationship: string;
  table: string;
  note?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
