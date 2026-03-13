
export enum QARating {
  PASSED = 'Passed',
  NEEDS_IMPROVEMENT = 'Needs Improvement',
  CRITICAL = 'Critical Issue'
}

export interface TransferFinding {
  section: string;
  missing: string;
  incorrect: string;
  additional: string;
  notes: string;
}

export interface QAScore {
  area: string;
  score: number; // 1-5
  notes: string;
}

export interface QAIssue {
  lessonTitle: string;
  location: string;
  issue: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  fix: string;
}

export enum RecommendationStatus {
  APPROVED = 'Approved',
  MINOR_REVISIONS = 'Approved with Minor Revisions',
  NEEDS_REVISION = 'Needs Revision',
  MAJOR_REWORK = 'Major Rework Required'
}

export interface QAReport {
  moduleName: string;
  overallScore: number;
  transferFindings: TransferFinding[];
  qaScores: QAScore[];
  issues: QAIssue[];
  recommendation: {
    status: RecommendationStatus;
    comment: string;
  };
  auditMode?: 'comparison' | 'direct';
  timestamp: string;
}

export interface Checklist {
  id: string;
  name: string;
  content: string;
  isDefault?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  reports: QAReport[];
  lastChecked: string;
  checklistId?: string; // Link project to a specific checklist
}
