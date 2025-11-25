export enum TimeHorizon {
  SHORT_TERM = "Short Term",
  LONG_TERM = "Long Term",
  BOTH = "Both"
}

export enum BudgetSeverity {
  NONE = "None",
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High"
}

export interface CouncilDecision {
  id: string;
  title: string;
  description: string;
  importanceScore: number; // 0-100
  timeHorizon: TimeHorizon;
  budgetImpactDescription: string;
  budgetSeverity: BudgetSeverity;
  affectedParties: string[];
  category: string;
  votingOutcome?: string; // e.g., "7-0", "Passed", "Tabled"
}

export interface AnalysisResult {
  summary: string;
  meetingDate?: string;
  decisions: CouncilDecision[];
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}