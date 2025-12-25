
export interface Source {
  title: string;
  uri: string;
}

export interface VerificationResult {
  claim: string;
  quote: string;
  veracityScore: number; // 0-10
  summary: string;
  sources: Source[];
}

export interface AnalysisReport {
  claims: VerificationResult[];
}

export type InputMode = 'text' | 'file' | 'url';

export enum AnalysisStatus {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  IDENTIFYING = 'IDENTIFYING',
  VERIFYING = 'VERIFYING',
  COMPILING = 'COMPILING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
