export type WorkloadType = 'gke' | 'cloud_run' | 'cloud_sql' | 'compute_vm' | 'pubsub' | 'load_balancer' | 'iam';
export type WorkloadStatus = 'healthy' | 'degraded' | 'critical' | 'maintenance';

export interface WorkloadMetrics {
  cpuUsagePct: number;
  memoryUsagePct: number;
  errorRatePct: number;
  requestsPerSec: number;
  latencyP99Ms: number;
  queueDepth?: number;
  dbConnectionsPct?: number;
}

export interface GCPWorkload {
  id: string;
  name: string;
  type: WorkloadType;
  project: string;
  region: string;
  status: WorkloadStatus;
  metrics: WorkloadMetrics;
  dependencies: string[]; // array of target workload IDs
  lastUpdated: string;
  version: string;
}

export type IncidentSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type IncidentStatus = 
  | 'OPEN_INVESTIGATING' 
  | 'REMEDIATION_RECOMMENDED' 
  | 'PENDING_APPROVAL' 
  | 'REMEDIATING' 
  | 'RESOLVED' 
  | 'DISMISSED';

export type ActionSafetyLevel = 'AUTO_SAFE' | 'REQUIRES_APPROVAL' | 'CRITICAL_GOVERNANCE';

export interface ExecutionStep {
  id: string;
  timestamp: string;
  step: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'SUCCESS' | 'FAILED';
  detail: string;
  outputLog?: string;
}

export interface RemediationOption {
  id: string;
  title: string;
  actionType: string;
  safetyLevel: ActionSafetyLevel;
  description: string;
  gcloudCommand: string;
  terraformDiff?: string;
  predictedImpact: {
    latencyReductionMs: number;
    errorRateReductionPct: number;
    costDeltaUSDHour: number;
    estimatedRecoveryTimeSec: number;
    riskScorePct: number;
  };
  steps: string[];
}

export interface RootCauseAnalysis {
  summary: string;
  probableCause: string;
  confidenceScore: number; // 0 - 100
  triggerEvent: string;
  investigationSteps: {
    title: string;
    description: string;
    status: 'passed' | 'failed' | 'warning' | 'info';
    source: 'Cloud Logging' | 'Cloud Monitoring' | 'Cloud Trace' | 'IAM Audit';
  }[];
  affectedComponents: string[];
  recommendedActionId: string;
}

export interface Incident {
  id: string;
  workloadId: string;
  workloadName: string;
  workloadType: WorkloadType;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  detectedAt: string;
  detectedBy: string;
  description: string;
  metricAnomalySummary: string;
  logsSnippet: string[];
  rootCauseAnalysis?: RootCauseAnalysis;
  remediationOptions?: RemediationOption[];
  selectedRemediationId?: string;
  authorizedBy?: string;
  authorizedAt?: string;
  resolvedAt?: string;
  executionLogs: ExecutionStep[];
  postMortemMarkdown?: string;
}

export interface GovernancePolicy {
  id: string;
  name: string;
  workloadTypes: WorkloadType[];
  safetyLevel: ActionSafetyLevel;
  autoExecute: boolean;
  requiresDualSignoff: boolean;
  maxCostImpactHourUSD: number;
  enabled: boolean;
  ruleDescription: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  incidentId: string;
  incidentTitle: string;
  workloadName: string;
  actor: 'AI Agent' | 'SRE Lead' | 'DevOps Engineer' | 'Governance Engine';
  actionTaken: string;
  safetyLevel: ActionSafetyLevel;
  status: 'SUCCESS' | 'FAILED' | 'CANCELLED';
  gcloudCommandExecuted: string;
  verificationCheck: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  timestamp: string;
  text: string;
  commandSnippet?: string;
  quickActions?: string[];
}
