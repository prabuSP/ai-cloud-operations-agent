import { GCPWorkload, Incident, GovernancePolicy, AuditLogEntry } from '../types';

export const INITIAL_WORKLOADS: GCPWorkload[] = [
  {
    id: 'wl-gke-payment',
    name: 'gke-prod-us-central1 / payment-service',
    type: 'gke',
    project: 'fintech-core-prod-940',
    region: 'us-central1',
    status: 'healthy',
    metrics: {
      cpuUsagePct: 42,
      memoryUsagePct: 68,
      errorRatePct: 0.02,
      requestsPerSec: 1450,
      latencyP99Ms: 48,
    },
    dependencies: ['wl-cloudsql-main', 'wl-pubsub-orders'],
    lastUpdated: new Date().toISOString(),
    version: 'v2.14.0',
  },
  {
    id: 'wl-cloudrun-billing',
    name: 'cloudrun-billing-api',
    type: 'cloud_run',
    project: 'fintech-core-prod-940',
    region: 'us-central1',
    status: 'critical',
    metrics: {
      cpuUsagePct: 98,
      memoryUsagePct: 94,
      errorRatePct: 14.8,
      requestsPerSec: 2800,
      latencyP99Ms: 2450,
    },
    dependencies: ['wl-cloudsql-main'],
    lastUpdated: new Date().toISOString(),
    version: 'v2.15.1-rc2',
  },
  {
    id: 'wl-cloudsql-main',
    name: 'cloudsql-pg-cluster-prod',
    type: 'cloud_sql',
    project: 'fintech-core-prod-940',
    region: 'us-central1',
    status: 'degraded',
    metrics: {
      cpuUsagePct: 88,
      memoryUsagePct: 82,
      errorRatePct: 3.2,
      requestsPerSec: 4200,
      latencyP99Ms: 820,
      dbConnectionsPct: 96,
    },
    dependencies: [],
    lastUpdated: new Date().toISOString(),
    version: 'PostgreSQL 15.4',
  },
  {
    id: 'wl-pubsub-orders',
    name: 'pubsub-order-events-topic',
    type: 'pubsub',
    project: 'fintech-core-prod-940',
    region: 'global',
    status: 'healthy',
    metrics: {
      cpuUsagePct: 15,
      memoryUsagePct: 22,
      errorRatePct: 0.0,
      requestsPerSec: 3200,
      latencyP99Ms: 12,
      queueDepth: 140,
    },
    dependencies: [],
    lastUpdated: new Date().toISOString(),
    version: '1.0',
  },
  {
    id: 'wl-gke-auth',
    name: 'gke-prod-us-central1 / auth-gateway',
    type: 'gke',
    project: 'fintech-core-prod-940',
    region: 'us-central1',
    status: 'healthy',
    metrics: {
      cpuUsagePct: 38,
      memoryUsagePct: 45,
      errorRatePct: 0.01,
      requestsPerSec: 5100,
      latencyP99Ms: 18,
    },
    dependencies: ['wl-cloudsql-main'],
    lastUpdated: new Date().toISOString(),
    version: 'v1.9.3',
  },
  {
    id: 'wl-lb-edge',
    name: 'global-external-http-lb',
    type: 'load_balancer',
    project: 'fintech-core-prod-940',
    region: 'global',
    status: 'degraded',
    metrics: {
      cpuUsagePct: 62,
      memoryUsagePct: 50,
      errorRatePct: 8.4,
      requestsPerSec: 8900,
      latencyP99Ms: 1950,
    },
    dependencies: ['wl-cloudrun-billing', 'wl-gke-payment'],
    lastUpdated: new Date().toISOString(),
    version: 'GCP-LB-v2',
  },
  {
    id: 'wl-iam-policy',
    name: 'iam-security-guardrails',
    type: 'iam',
    project: 'fintech-core-prod-940',
    region: 'global',
    status: 'healthy',
    metrics: {
      cpuUsagePct: 5,
      memoryUsagePct: 10,
      errorRatePct: 0.0,
      requestsPerSec: 0,
      latencyP99Ms: 5,
    },
    dependencies: [],
    lastUpdated: new Date().toISOString(),
    version: 'v3.2',
  },
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-2026-8812',
    workloadId: 'wl-cloudrun-billing',
    workloadName: 'cloudrun-billing-api',
    workloadType: 'cloud_run',
    title: 'Cloud Run HTTP 504 Gateway Timeout spike & OOM Kills on billing-api',
    severity: 'CRITICAL',
    status: 'PENDING_APPROVAL',
    detectedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    detectedBy: 'Sentinel AI Observability Engine',
    description: 'HTTP 504 Error rate reached 14.8% with average response latency spiking to 2,450ms following deployment v2.15.1-rc2. Cloud Run instance count hit max limit (100) with container OOM crashes.',
    metricAnomalySummary: 'P99 Latency: 2450ms (+4100%) | Memory: 94% | 5xx Errors: 14.8% | Container Restarts: 42/min',
    logsSnippet: [
      '[2026-08-09T08:25:01.102Z] severe: [cloudrun-billing-api] Container terminated: memory limit exceeded (512MiB).',
      '[2026-08-09T08:25:03.441Z] error: [cloudrun-billing-api] Unhandled rejection: Connection pool timeout acquiring lock on Cloud SQL postgres table billing_transactions_v2.',
      '[2026-08-09T08:25:06.890Z] warning: [cloudrun-billing-api] Revision cloudrun-billing-api-00042-xyz container failed liveness probe on port 8080.',
      '[2026-08-09T08:25:10.215Z] severe: [Cloud Monitoring Alert] SLO breach: Latency P99 > 1000ms for 5 consecutive minutes.'
    ],
    rootCauseAnalysis: {
      summary: 'Deployment v2.15.1-rc2 introduced an unindexed query on billing_transactions_v2 with an unclosed DB connection in batch billing worker threads, causing Cloud SQL pool exhaustion and memory leak.',
      probableCause: 'Unbounded memory cache leak in worker.go & database lock contention on Cloud SQL table billing_transactions_v2 introduced in commit hash a9b4c1e.',
      confidenceScore: 96,
      triggerEvent: 'Automated deployment of revision cloudrun-billing-api-00042-xyz at 08:20:00 UTC.',
      investigationSteps: [
        {
          title: 'Cloud Logging Stack Trace Inspection',
          description: 'Parsed 1,420 error log lines. Identified recurring fatal stack trace in connection_pool.go:84 attempting to acquire lock on billing_transactions_v2.',
          status: 'failed',
          source: 'Cloud Logging'
        },
        {
          title: 'Cloud Trace Dependency Analysis',
          description: 'Traced HTTP POST /v2/charge requests. 92% of latency spent blocked waiting for PostgreSQL connection checkout.',
          status: 'failed',
          source: 'Cloud Trace'
        },
        {
          title: 'Cloud Monitoring Revision Comparison',
          description: 'Compared metrics between previous revision 00041 and 00042. Revision 00042 exhibits 12x higher memory growth rate per request.',
          status: 'info',
          source: 'Cloud Monitoring'
        }
      ],
      affectedComponents: ['cloudrun-billing-api', 'cloudsql-pg-cluster-prod', 'global-external-http-lb'],
      recommendedActionId: 'rem-rollback-billing'
    },
    remediationOptions: [
      {
        id: 'rem-rollback-billing',
        title: 'Roll back Cloud Run Traffic to Previous Safe Revision (00041)',
        actionType: 'traffic_rollback',
        safetyLevel: 'REQUIRES_APPROVAL',
        description: 'Immediately shift 100% of Cloud Run traffic back to revision cloudrun-billing-api-00041-abc which ran stably with 0.01% error rate.',
        gcloudCommand: 'gcloud run services update-traffic cloudrun-billing-api --to-revisions=cloudrun-billing-api-00041-abc=100 --region=us-central1',
        terraformDiff: `resource "google_cloud_run_service" "billing" {
-  revision = "cloudrun-billing-api-00042-xyz" // v2.15.1-rc2 (buggy)
+  revision = "cloudrun-billing-api-00041-abc" // v2.15.0 (stable)
}`,
        predictedImpact: {
          latencyReductionMs: 2400,
          errorRateReductionPct: 14.7,
          costDeltaUSDHour: 0,
          estimatedRecoveryTimeSec: 25,
          riskScorePct: 4,
        },
        steps: [
          'Verify container readiness of target revision cloudrun-billing-api-00041-abc in us-central1',
          'Execute gcloud traffic migration commandshifting 100% ingress weight',
          'Verify Cloud Run HTTP 200 response rate across us-central1 endpoints',
          'Flush stale connection locks on Cloud SQL cluster'
        ]
      },
      {
        id: 'rem-scale-memory-billing',
        title: 'Hot-Scale Cloud Run Instance Memory (512MiB -> 2GiB) & Max Instances',
        actionType: 'resource_upscale',
        safetyLevel: 'AUTO_SAFE',
        description: 'Increase instance memory limit to 2GiB and concurrency to mitigate immediate OOM crash loops while dev team prepares patch.',
        gcloudCommand: 'gcloud run services update cloudrun-billing-api --memory=2Gi --max-instances=150 --region=us-central1',
        predictedImpact: {
          latencyReductionMs: 1200,
          errorRateReductionPct: 8.0,
          costDeltaUSDHour: 4.80,
          estimatedRecoveryTimeSec: 45,
          riskScorePct: 18,
        },
        steps: [
          'Issue gcloud run update with 2Gi memory spec',
          'Wait for new revision deployment',
          'Monitor memory headroom'
        ]
      }
    ],
    executionLogs: [
      {
        id: 'ex-1',
        timestamp: new Date(Date.now() - 11 * 60 * 1000).toISOString(),
        step: 'Incident Triggered',
        status: 'SUCCESS',
        detail: 'Cloud Monitoring metric threshold breach: 5xx error rate > 5.0% for 3 mins.',
      },
      {
        id: 'ex-2',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        step: 'AI Deep Investigation',
        status: 'SUCCESS',
        detail: 'Gemini AI agent analyzed 1,420 log records, correlated Cloud Trace span IDs, and identified root cause.',
      },
      {
        id: 'ex-3',
        timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
        step: 'Dry-Run Simulation Complete',
        status: 'SUCCESS',
        detail: 'Simulated traffic rollback: Estimated recovery time 25s, Risk Score 4%. Awaiting SRE Lead Authorization.',
      }
    ]
  },
  {
    id: 'INC-2026-8810',
    workloadId: 'wl-cloudsql-main',
    workloadName: 'cloudsql-pg-cluster-prod',
    workloadType: 'cloud_sql',
    title: 'Cloud SQL Postgres connection pool saturation (96% limit reached)',
    severity: 'HIGH',
    status: 'OPEN_INVESTIGATING',
    detectedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    detectedBy: 'Cloud SQL Insights Monitor',
    description: 'Active database connections reached 960/1000 max connection limit. Query lock latency elevated to 820ms.',
    metricAnomalySummary: 'Active Connections: 960/1000 (96%) | Lock Wait Time: 820ms | Buffer Cache Hit Ratio: 89.2%',
    logsSnippet: [
      '[2026-08-09T07:52:12.112Z] warning: [cloudsql-pg-cluster-prod] max_connections limit approaching: 960 active backend sessions.',
      '[2026-08-09T07:52:15.801Z] info: [Cloud SQL Insights] Long running transaction (> 120s) detected in pid 44102 executing SELECT pg_advisory_xact_lock...'
    ],
    executionLogs: []
  }
];

export const SIMULATION_TEMPLATES: Omit<Incident, 'id' | 'detectedAt'>[] = [
  {
    workloadId: 'wl-gke-payment',
    workloadName: 'gke-prod-us-central1 / payment-service',
    workloadType: 'gke',
    title: 'GKE Pod CrashLoopBackOff due to unhandled NullPointerException in checkout-v2',
    severity: 'CRITICAL',
    status: 'OPEN_INVESTIGATING',
    detectedBy: 'Sentinel AI GKE Cluster Agent',
    description: '18 Kubernetes pods in default/payment-service entered CrashLoopBackOff status following configuration map update. Payment processing endpoints returning 500 Internal Server Error.',
    metricAnomalySummary: 'Pod Restarts: 84/min | Available Replicas: 2/20 | Request Failure Rate: 34.2% | P99 Latency: 3100ms',
    logsSnippet: [
      '[2026-08-09T08:32:01.002Z] severe: [payment-service-7f89d9c4-x9z1] java.lang.NullPointerException: Cannot invoke "PaymentGatewayConfig.getSecretKey()" because "config" is null',
      '[2026-08-09T08:32:02.110Z] error: [GKE Kubelet] Container payment-service failed liveness probe, restarting container...',
      '[2026-08-09T08:32:04.551Z] severe: [payment-service-7f89d9c4-x9z1] Back-off 5m0s restarting failed container payment-service in pod default/payment-service-7f89d9c4-x9z1'
    ],
    executionLogs: []
  },
  {
    workloadId: 'wl-pubsub-orders',
    workloadName: 'pubsub-order-events-topic',
    workloadType: 'pubsub',
    title: 'Pub/Sub Dead Letter Queue surge (18,400 unacknowledged messages)',
    severity: 'HIGH',
    status: 'OPEN_INVESTIGATING',
    detectedBy: 'Pub/Sub SLA Guard',
    description: 'Subscriber queue depth ballooned to 18,400 backlog messages due to schema validation mismatch between producer and order-processor subscriber.',
    metricAnomalySummary: 'Backlog Messages: 18,400 | Oldest Unacked Message Age: 42 mins | Consumer Throughput: -85%',
    logsSnippet: [
      '[2026-08-09T08:30:10.120Z] warning: [pubsub-order-events-topic] Message dead-lettered after 5 max delivery attempts (Subscription: order-processor-sub).',
      '[2026-08-09T08:30:12.890Z] error: [order-processor-sub] Failed to deserialize PubSub payload: Field "currency_code" is required but missing in message JSON schema.'
    ],
    executionLogs: []
  },
  {
    workloadId: 'wl-iam-policy',
    workloadName: 'iam-security-guardrails',
    workloadType: 'iam',
    title: 'Security Alert: Unauthorized Service Account Key Creation & Public Storage Bucket IAM Drift',
    severity: 'CRITICAL',
    status: 'OPEN_INVESTIGATING',
    detectedBy: 'GCP Security Command Center AI',
    description: 'Anomalous service account key generated for storage-admin-sa with `roles/storage.admin` permissions, accompanied by public read permission modification on gs://fintech-customer-docs-prod.',
    metricAnomalySummary: 'IAM Anomaly Score: 98/100 | Public Storage Buckets: 1 | Key Generation Source: Unknown IP 185.220.101.5',
    logsSnippet: [
      '[2026-08-09T08:35:10.001Z] severe: [IAM Audit Log] Method google.iam.admin.v1.CreateServiceAccountKey invoked by user dev-temp-user@external-partner.com',
      '[2026-08-09T08:35:12.441Z] severe: [Cloud Storage Audit] SetIamPolicy modified on bucket gs://fintech-customer-docs-prod: added entity allUsers with role roles/storage.objectViewer.'
    ],
    executionLogs: []
  }
];

export const INITIAL_GOVERNANCE_POLICIES: GovernancePolicy[] = [
  {
    id: 'gov-1',
    name: 'GKE Pod & Revision Traffic Rollback',
    workloadTypes: ['gke', 'cloud_run'],
    safetyLevel: 'REQUIRES_APPROVAL',
    autoExecute: false,
    requiresDualSignoff: false,
    maxCostImpactHourUSD: 10,
    enabled: true,
    ruleDescription: 'Shifting traffic or rolling back deployment revisions requires single SRE Lead authorization signature.'
  },
  {
    id: 'gov-2',
    name: 'Auto-Healing Container Resource Hot-Scaling',
    workloadTypes: ['cloud_run', 'gke', 'compute_vm'],
    safetyLevel: 'AUTO_SAFE',
    autoExecute: true,
    requiresDualSignoff: false,
    maxCostImpactHourUSD: 25,
    enabled: true,
    ruleDescription: 'Automated CPU/Memory scaling actions up to $25/hr cost delta can auto-execute without human wait when health checks fail.'
  },
  {
    id: 'gov-3',
    name: 'Database Instance Resizing & Connection Kill',
    workloadTypes: ['cloud_sql'],
    safetyLevel: 'REQUIRES_APPROVAL',
    autoExecute: false,
    requiresDualSignoff: true,
    maxCostImpactHourUSD: 100,
    enabled: true,
    ruleDescription: 'Cloud SQL database failover or session termination requires Dual Sign-Off (SRE Lead + DB Admin).'
  },
  {
    id: 'gov-4',
    name: 'Security & IAM Lockdown Protocol',
    workloadTypes: ['iam'],
    safetyLevel: 'CRITICAL_GOVERNANCE',
    autoExecute: true,
    requiresDualSignoff: false,
    maxCostImpactHourUSD: 0,
    enabled: true,
    ruleDescription: 'Automated immediate revocation of compromised service account keys and bucket public access enforcement is auto-authorized in emergency mode.'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-901',
    timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    incidentId: 'INC-2026-8790',
    incidentTitle: 'Cloud Load Balancer SSL Certificate Expiry Warning',
    workloadName: 'global-external-http-lb',
    actor: 'AI Agent',
    actionTaken: 'Issued automated Google-Managed SSL Certificate Renewal request via GCP API',
    safetyLevel: 'AUTO_SAFE',
    status: 'SUCCESS',
    gcloudCommandExecuted: 'gcloud compute ssl-certificates create cert-lb-2026-auto --domains=api.fintech-prod.com',
    verificationCheck: 'GCP SSL Certificate Provisioning status: ACTIVE'
  },
  {
    id: 'AUD-900',
    timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    incidentId: 'INC-2026-8785',
    incidentTitle: 'GKE Node Pool Autoscaling Throttle',
    workloadName: 'gke-prod-us-central1 / payment-service',
    actor: 'SRE Lead',
    actionTaken: 'Authorized node pool resize from 10 -> 18 nodes following traffic surge',
    safetyLevel: 'REQUIRES_APPROVAL',
    status: 'SUCCESS',
    gcloudCommandExecuted: 'gcloud container clusters resize gke-prod-us-central1 --node-pool=default-pool --num-nodes=18 --region=us-central1',
    verificationCheck: 'All 18 nodes reached Ready status in 112s'
  }
];
