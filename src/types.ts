export interface Finding {
  location: string;
  claim: string;
  issue: string;
  justificationNeeded: string;
}

export interface MethodologicalFlaw {
  flaw: string;
  location: string;
  explanation: string;
}

export interface MethodologyPillar {
  score: number;
  findings: Finding[];
  methodologicalFlaws: MethodologicalFlaw[];
}

export interface DetectedPhrase {
  phrase: string;
  context: string;
  alternative: string;
}

export interface FlowIssue {
  location: string;
  issue: string;
  suggestion: string;
}

export interface AiTonePillar {
  score: number;
  detectedPhrases: DetectedPhrase[];
  flowIssues: FlowIssue[];
}

export interface Violation {
  rule: string;
  details: string;
}

export interface ImradPillar {
  score: number;
  hasResearchGap: boolean;
  researchGapComments: string;
  sotaStyle: string;
  sotaComments: string;
  violations: Violation[];
}

export interface GrammarIssue {
  originalQuote: string;
  errorType: "typo" | "grammar" | "conversational_english" | "style_violation" | string;
  explanation: string;
  correctionSuggestion: string;
}

export interface GrammarPillar {
  score: number;
  issues: GrammarIssue[];
}

export interface ReferenceIssue {
  citation: string;
  issue: string;
  recommendation: string;
}

export interface ReferenceAuditPillar {
  score: number;
  recencyPercentage: number;
  primarySourcePercentage: number;
  noveltyScore: number;
  issues: ReferenceIssue[];
  noveltyComments: string;
}

export interface Pillars {
  methodology: MethodologyPillar;
  aiToneDetection: AiTonePillar;
  imradCompliance: ImradPillar;
  grammarTypography: GrammarPillar;
  referenceAudit?: ReferenceAuditPillar;
}

export interface AspectDeepDive {
  aspectName: string;
  sharpAnalysis: string[];
  actionableFixes: string[];
}

export interface ReviewResult {
  isTooShort: boolean;
  shortWarningMessage?: string;
  verdict: "Reject" | "Major Revision" | "Minor Revision" | string;
  verdictReason: string;
  overallScore: number;
  pillars: Pillars;
  aspectDeepDives?: AspectDeepDive;
}

export interface PolishingResult {
  originalText: string;
  polishedText: string;
  improvements: string[];
  vocabularyUpgrades: {
    from: string;
    to: string;
    reason: string;
  }[];
}

export type ReviewAspectTab = "all" | "methodology" | "aiTone" | "imrad" | "grammar" | "references" | "polish";
