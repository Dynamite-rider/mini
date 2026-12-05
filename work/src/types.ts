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
  eVerify?: string;
  sponsorship?: string;
}

export interface BenchmarkRanking {
  rank: number;
  node_id: string;
  company: string;
  role_title: string;
  euclidean_distance: number;
}

export interface ResumeAuditResult {
  audit_id: number;
  candidate_name: string;
  matched_node_id: string;
  company: string;
  role_title: string;
  e_verify?: string;
  sponsorship?: string;
  euclidean_distance: number;
  ats_score: number;
  matched_tokens: string[];
  deficit_tokens: string[];
  displaceability_rate: number;
  benchmark_rankings?: BenchmarkRanking[];
}

export interface AstStructuralMetrics {
  total_nodes: number;
  max_depth: number;
  function_count: number;
  class_count: number;
  control_flow_count: number;
  async_constructs: number;
  syntax_errors: number;
  unique_node_types: number;
  ast_fingerprint: string;
}

export interface SkillsPassportDbRecord {
  passport_id: string;
  audit_id: number | null;
  candidate_name: string;
  verified_tokens: string[];
  ast_status: string;
  issued_at: string;
}

export interface AstVerificationResult {
  verification_id: number;
  audit_id: number | null;
  language: string;
  plagiarism_score: number;
  status: string;
  matched_signature: string | null;
  structural_metrics: AstStructuralMetrics;
  passport_id: string | null;
  skills_passport: SkillsPassportDbRecord | null;
}

export interface DbSchemaColumn {
  name: string;
  type: string;
  constraints: string;
}

export interface DbSchemaTable {
  table: string;
  description: string;
  primary_key: string;
  foreign_keys: string[];
  columns: DbSchemaColumn[];
}

export interface DbRecordsResponse {
  database_file: string;
  counts: {
    corporate_benchmarks: number;
    candidate_audits: number;
    ast_verifications: number;
    skills_passports: number;
  };
  schema: DbSchemaTable[];
  records: {
    corporate_benchmarks: Array<{
      node_id: string;
      company: string;
      role_title: string;
      required_tokens: string[];
      e_verify: string;
      sponsorship: string;
    }>;
    candidate_audits: Array<{
      id: number;
      candidate_name: string;
      raw_text_snippet: string;
      matched_node_id: string;
      euclidean_distance: number;
      ats_score: number;
      matched_tokens: string[];
      deficit_tokens: string[];
      displaceability_rate: number;
      created_at: string;
    }>;
    ast_verifications: Array<{
      id: number;
      audit_id: number | null;
      language: string;
      plagiarism_score: number;
      status: string;
      matched_signature: string | null;
      structural_metrics: AstStructuralMetrics;
      created_at: string;
    }>;
    skills_passports: SkillsPassportDbRecord[];
  };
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
