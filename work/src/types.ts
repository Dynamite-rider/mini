export interface CandidateProfile {
  id: string;
  name: string;
  tierLabel: string;
  college: string;
  cgpa: number;
  skills: string[];
  automationDisplaceability: number; // e.g. 88%
  placementBlock: string;
  githubCommits: number;
  githubRepos: number;
  prMergedCount: number;
  limboMonthsDelayed: number;
  limboStatus: string;
  avatarSeed: string;
}

export interface CorporateTarget {
  id: string;
  company: string;
  location: string;
  roleTitle: string;
  nodeId: string;
  division: string;
  requirements: string[];
  baseLPA: string;
  mutationContext: string;
  architecturalFocus: string;
}

export interface DeficitAnalysis {
  candidateId: string;
  targetId: string;
  candidateSkills: string[];
  targetSkills: string[];
  intersectingSkills: string[];
  missingSkills: string[]; // JD \ R
  matchPercentage: number;
  surplusSkills: string[];
  calculatedDisplaceability: number;
  p99CalcLatencyMs: number;
}

export interface AuditResult {
  url: string;
  title: string;
  provider: string;
  claimedCostINR: number;
  predatoryRiskScore: number; // 0 - 100
  boilerplatePlagiarismRisk: number; // 0 - 100
  redFlags: string[];
  freeAlternatives: {
    resourceName: string;
    type: string;
    url: string;
    description: string;
  }[];
  monetarySavingsINR: number;
}

export interface MutatedProjectSpec {
  projectName: string;
  regionalContext: string;
  targetGccNode: string;
  technologiesUsed: string[];
  uniquenessScore: number;
  architectureSummary: string;
  directoryTree: string;
  coreImplementationCode: string;
  dockerfileConfig: string;
}

export interface BridgeOpportunity {
  id: string;
  title: string;
  organization: string;
  type: 'Open-Source Bounty' | 'Micro-Consulting' | 'Contract-to-Hire Pilot';
  monthlyCompINR: number;
  requiredSkills: string[];
  difficulty: 'Intermediate' | 'Advanced' | 'Production-Ready';
  status: 'Available' | 'Assigned' | 'In-Review';
}
