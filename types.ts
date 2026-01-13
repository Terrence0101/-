
export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  oracleDeconstruction?: string;
  timestamp: number;
}

export interface OracleInterpretation {
  visualRepresentation: string;
  ideographicLogic: string;
  philosophicalSpeculation: string;
}
