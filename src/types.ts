export type RiskLevel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type IncidentStatus = 
  | 'DETECTED'
  | 'JUSTIFICATION_PENDING'
  | 'UNDER_REVIEW'
  | 'TEMP_APPROVED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CLOSED';

export type ApplicationSanctionStatus = 'SANCTIONED' | 'UNSANCTIONED' | 'UNDER_REVIEW' | 'TEMP_SANCTIONED' | 'BLOCKED';

export interface FirewallLog {
  id: string;
  timestamp: string;
  srcIp: string;
  srcHost: string;
  destIp: string;
  destDomain: string;
  destPort: number;
  protocol: 'TCP' | 'UDP' | 'TLS' | 'QUIC' | 'HTTP' | 'HTTPS' | 'SSH';
  bytesSent: number;
  bytesReceived: number;
  durationSec: number;
  packetCount: number;
  user: string;
  department: string;
  applicationName: string;
  category: string;
  processName: string;
  isBackgroundService: boolean;
  action: 'ALLOW' | 'BLOCK' | 'ALERT';
}

export interface EventMatrixRow {
  appName: string;
  user: string;
  department: string;
  packetEntropy: number; // 0-1 (measure of encrypted/compressed payload randomness)
  inOutRatio: number; // Bytes sent / Bytes received
  portAnomalyScore: number; // 0-1 (e.g. non-standard ports)
  offHoursScore: number; // 0-1 (activity outside 9am-6pm)
  connectionFrequency: number; // Connections per minute
  transferVelocityMBps: number; // Outbound speed MB/s
  destReputationScore: number; // 0-100 (higher = safer, lower = risky)
  processIntegrity: number; // 0-1 (signed cert, recognized path)
  totalBytesMB: number;
  sessionCount: number;
  vector: number[]; // [entropy, inOutRatioNorm, portAnomaly, offHours, connFreqNorm, velocityNorm, repInverted, procInverted]
}

export interface AnomalyMetrics {
  clusterId: number;
  centroidDistance: number;
  isIqrOutlier: boolean;
  iqrValue: number;
  upperThreshold: number;
  stabilizationScore: number; // Temporal EMA S_t
  rawAnomalyScore: number; // 0-100
  earlyDriftVelocity: number; // Delta Risk / Delta t (e.g. +14% / hour)
  anomalyLevel: RiskLevel;
}

export interface ExplainableFactor {
  factor: string;
  weight: number; // positive increases risk, negative decreases
  description: string;
  category: 'Network' | 'Data' | 'User' | 'Policy' | 'Reputation';
  severity: 'low' | 'medium' | 'high' | 'critical' | 'benign';
}

export interface RiskAssessment {
  overallRiskScore: number; // 0-100
  riskLevel: RiskLevel;
  subScores: {
    networkBehavior: number; // 0-100 (25%)
    dataSensitivity: number; // 0-100 (25%)
    userContext: number;     // 0-100 (20%)
    policyViolation: number; // 0-100 (20%)
    reputationPenalty: number; // 0-100 (10%)
  };
  explainableFactors: ExplainableFactor[];
  summaryReason: string;
  mitreMapping?: string[];
  earlyWarningIndicator: 'STABLE' | 'MODERATE_DRIFT' | 'RAPID_ESCALATION';
}

export interface FalsePositiveCheck {
  isFalsePositive: boolean;
  confidence: number; // 0-100%
  serviceType?: 'OS_TELEMETRY' | 'CDN_TRAFFIC' | 'CORS_PREFLIGHT' | 'CLOUD_PROVIDER_BEACON' | 'LEGITIMATE_DAEMON';
  matchedRule?: string;
  rationale: string;
}

export interface EmployeeJustification {
  submittedAt?: string;
  businessNeed: string;
  businessUrgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL_PROJECT';
  alternativeSanctionedToolConsidered: string;
  dataClassificationInvolved: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED_PII_FINANCIAL';
  projectContext: string;
  employeeComments: string;
  userEmail: string;
}

export interface AdminDecision {
  decidedAt?: string;
  decision: 'APPROVE' | 'TEMP_APPROVE' | 'REJECT' | 'QUARANTINE' | 'FALSE_POSITIVE';
  notes: string;
  reviewerName: string;
  temporaryDurationDays?: number;
  expiresAt?: string;
  policyUpdateAction?: 'ADD_TO_SANCTIONED' | 'ADD_TO_BLOCKLIST' | 'UPDATE_WHITELIST' | 'CREATE_CONDITIONAL_POLICY';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  previousState?: string;
  newState?: string;
}

export interface ShadowITIncident {
  id: string;
  appName: string;
  appCategory: string;
  user: string;
  userRole: string;
  department: string;
  deviceIp: string;
  detectedAt: string;
  status: IncidentStatus;
  sanctionStatus: ApplicationSanctionStatus;
  
  // Pipeline analysis artifacts
  eventMatrix: EventMatrixRow;
  anomalyMetrics: AnomalyMetrics;
  riskAssessment: RiskAssessment;
  falsePositiveCheck: FalsePositiveCheck;
  
  // Workflow attributes
  employeeJustification?: EmployeeJustification;
  adminDecision?: AdminDecision;
  auditTrail: AuditLogEntry[];
  
  // LLM / Gemini analysis cache
  geminiExplanation?: {
    narrative: string;
    threatVector: string;
    recommendedMitigation: string[];
    justificationAssessment?: string;
  };
}

export interface UserBehaviorProfile {
  username: string;
  name: string;
  department: string;
  role: string;
  riskScore: number; // 0-100
  trustLevel: 'HIGH_TRUST' | 'STANDARD' | 'ELEVATED_WATCH' | 'RESTRICTED';
  totalShadowAppsDetected: number;
  repeatedBreachesCount: number;
  activeIncidentsCount: number;
  approvedExceptionsCount: number;
  lastIncidentTimestamp: string;
  topUsedShadowApps: string[];
}

export interface ApplicationCatalogItem {
  id: string;
  name: string;
  category: string;
  status: ApplicationSanctionStatus;
  vendor: string;
  approvedDepartments: string[];
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'PROHIBITED';
  dataStorageCompliance: string[];
  notes: string;
  lastAudited: string;
  activeUserCount: number;
}

export type ApprovedApplication = {
  id: string;
  name: string;
  category: string;
  vendor: string;
  status: 'SANCTIONED' | 'TEMP_APPROVED' | 'BLOCKED';
  approvedAt: string;
  expiresAt?: string;
  allowedDepartments: string[];
  allowedRoles: string[];
  maxAllowedRiskScore: number;
  reviewFrequencyMonths: number;
};


export interface IEEEPaperSection {
  id: string;
  title: string;
  content: string;
  equations?: { label: string; formula: string; explanation: string }[];
  subsections?: { title: string; content: string }[];
}

export interface BenchmarkMetrics {
  algorithm: string;
  precision: number;
  recall: number;
  f1Score: number;
  accuracy: number;
  falsePositiveRate: number;
  rocAuc: number;
  earlyDetectionLeadTimeMin: number;
}
