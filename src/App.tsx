import React, { useState } from 'react';
import {
  GCPWorkload,
  Incident,
  GovernancePolicy,
  AuditLogEntry,
  RemediationOption,
} from './types';
import {
  INITIAL_WORKLOADS,
  INITIAL_INCIDENTS,
  INITIAL_GOVERNANCE_POLICIES,
  INITIAL_AUDIT_LOGS,
  SIMULATION_TEMPLATES,
} from './data/mockData';
import { Navbar } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { IncidentDetailsModal } from './components/IncidentDetailsModal';
import { GovernancePanel } from './components/GovernancePanel';
import { AuditLogView } from './components/AuditLogView';
import { CopilotDrawer } from './components/CopilotDrawer';
import { Activity, ShieldCheck, FileText, Bot, RefreshCw } from 'lucide-react';

export default function App() {
  const [workloads, setWorkloads] = useState<GCPWorkload[]>(INITIAL_WORKLOADS);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [policies, setPolicies] = useState<GovernancePolicy[]>(INITIAL_GOVERNANCE_POLICIES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [governanceMode, setGovernanceMode] = useState<'guarded' | 'autonomous'>('guarded');
  const [activeViewTab, setActiveViewTab] = useState<'overview' | 'governance' | 'audit'>('overview');
  
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);

  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isInvestigating, setIsInvestigating] = useState<boolean>(false);
  const [isSimulatingDryRun, setIsSimulatingDryRun] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  const activeIncidentsCount = incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'DISMISSED').length;
  const criticalCount = incidents.filter((i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED').length;

  // Handler: Simulate New GCP Infrastructure Incident
  const handleSimulateIncident = async (templateIndex?: number) => {
    setIsSimulating(true);

    const templateIdx = templateIndex !== undefined ? templateIndex : Math.floor(Math.random() * SIMULATION_TEMPLATES.length);
    const template = SIMULATION_TEMPLATES[templateIdx];

    const newIncidentId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const newIncident: Incident = {
      ...template,
      id: newIncidentId,
      detectedAt: nowIso,
      status: 'OPEN_INVESTIGATING',
      executionLogs: [
        {
          id: `ex-${Date.now()}`,
          timestamp: nowIso,
          step: 'Anomaly Detected',
          status: 'SUCCESS',
          detail: `Cloud Monitoring metric threshold breach: ${template.metricAnomalySummary}`,
        },
      ],
    };

    // Update target workload status to critical or degraded
    setWorkloads((prev) =>
      prev.map((w) =>
        w.id === template.workloadId
          ? {
              ...w,
              status: template.severity === 'CRITICAL' ? 'critical' : 'degraded',
              metrics: {
                ...w.metrics,
                errorRatePct: Math.min(25, w.metrics.errorRatePct + 12),
                latencyP99Ms: w.metrics.latencyP99Ms * 3,
              },
            }
          : w
      )
    );

    setIncidents((prev) => [newIncident, ...prev]);
    setSelectedIncident(newIncident);

    // Call server-side Gemini AI investigation automatically
    try {
      const res = await fetch('/api/sre/investigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newIncident.title,
          workloadName: newIncident.workloadName,
          workloadType: newIncident.workloadType,
          metricAnomalySummary: newIncident.metricAnomalySummary,
          logsSnippet: newIncident.logsSnippet,
        }),
      });

      if (res.ok) {
        const rcaData = await res.json();
        const updatedIncident: Incident = {
          ...newIncident,
          status: 'PENDING_APPROVAL',
          rootCauseAnalysis: {
            summary: rcaData.summary || 'AI Investigation complete.',
            probableCause: rcaData.probableCause || 'Unhandled exception in workload.',
            confidenceScore: rcaData.confidenceScore || 92,
            triggerEvent: rcaData.triggerEvent || 'Config change detected.',
            investigationSteps: rcaData.investigationSteps || [],
            affectedComponents: rcaData.affectedComponents || [newIncident.workloadName],
            recommendedActionId: rcaData.recommendedActionId || 'action-1',
          },
          remediationOptions: rcaData.remediations || [
            {
              id: 'rem-auto-1',
              title: `Auto-Remediate ${newIncident.workloadName}`,
              actionType: 'restart_or_scale',
              safetyLevel: 'REQUIRES_APPROVAL',
              description: 'Issue gcloud deployment revision update and verify liveness probe.',
              gcloudCommand: `gcloud container clusters resize ${newIncident.workloadName} --num-nodes=10`,
              predictedImpact: {
                latencyReductionMs: 1200,
                errorRateReductionPct: 15,
                costDeltaUSDHour: 2.5,
                estimatedRecoveryTimeSec: 30,
                riskScorePct: 5,
              },
              steps: ['Validate IAM credentials', 'Execute gcloud CLI command', 'Verify HTTP 200 response rate'],
            },
          ],
        };

        setIncidents((prev) => prev.map((i) => (i.id === newIncidentId ? updatedIncident : i)));
        setSelectedIncident(updatedIncident);
      }
    } catch (err) {
      console.error('Error in auto AI investigation:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Handler: Manual Deep AI Investigation
  const handleInvestigateIncident = async (incidentId: string) => {
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;

    setIsInvestigating(true);

    try {
      const res = await fetch('/api/sre/investigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: inc.title,
          workloadName: inc.workloadName,
          workloadType: inc.workloadType,
          metricAnomalySummary: inc.metricAnomalySummary,
          logsSnippet: inc.logsSnippet,
        }),
      });

      if (res.ok) {
        const rcaData = await res.json();
        setIncidents((prev) =>
          prev.map((i) => {
            if (i.id === incidentId) {
              const updated = {
                ...i,
                status: 'PENDING_APPROVAL' as const,
                rootCauseAnalysis: {
                  summary: rcaData.summary,
                  probableCause: rcaData.probableCause,
                  confidenceScore: rcaData.confidenceScore,
                  triggerEvent: rcaData.triggerEvent,
                  investigationSteps: rcaData.investigationSteps,
                  affectedComponents: rcaData.affectedComponents,
                  recommendedActionId: rcaData.recommendedActionId,
                },
                remediationOptions: rcaData.remediations || i.remediationOptions,
              };
              if (selectedIncident?.id === incidentId) {
                setSelectedIncident(updated);
              }
              return updated;
            }
            return i;
          })
        );
      }
    } catch (err) {
      console.error('Error running AI investigation:', err);
    } finally {
      setIsInvestigating(false);
    }
  };

  // Handler: Run AI Dry-Run Simulation
  const handleRunDryRun = async (incidentId: string, option: RemediationOption) => {
    setIsSimulatingDryRun(true);

    try {
      const res = await fetch('/api/sre/dry-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workloadName: selectedIncident?.workloadName,
          gcloudCommand: option.gcloudCommand,
          actionTitle: option.title,
        }),
      });

      if (res.ok) {
        const dryRunData = await res.json();
        // Append dry-run step to execution log
        const logStep = {
          id: `ex-dry-${Date.now()}`,
          timestamp: new Date().toISOString(),
          step: 'AI Dry-Run Validated',
          status: 'SUCCESS' as const,
          detail: `Simulation passed. Risk Level: ${dryRunData.riskLevel || 'LOW'}, Downtime Risk: ${dryRunData.downtimeRiskSec || 0}s. Recommendation: ${dryRunData.recommendation}`,
        };

        setIncidents((prev) =>
          prev.map((i) => {
            if (i.id === incidentId) {
              const updated = { ...i, executionLogs: [...i.executionLogs, logStep] };
              if (selectedIncident?.id === incidentId) setSelectedIncident(updated);
              return updated;
            }
            return i;
          })
        );
      }
    } catch (err) {
      console.error('Error running dry run simulation:', err);
    } finally {
      setIsSimulatingDryRun(false);
    }
  };

  // Handler: Execute Authorized Remediation Action
  const handleExecuteRemediation = async (
    incidentId: string,
    remediationOptionId: string,
    signoffName: string
  ) => {
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;

    const selectedOption = inc.remediationOptions?.find((o) => o.id === remediationOptionId);
    if (!selectedOption) return;

    setIsExecuting(true);

    const nowIso = new Date().toISOString();

    // Step 1: Mark status REMEDIATING
    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, status: 'REMEDIATING' } : i))
    );

    // Simulate step-by-step terminal output
    await new Promise((r) => setTimeout(r, 800));

    const step1Log = {
      id: `ex-1-${Date.now()}`,
      timestamp: new Date().toISOString(),
      step: 'Authorization Verified',
      status: 'SUCCESS' as const,
      detail: `Signoff verified by ${signoffName}. Governance policy compliant.`,
    };

    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, executionLogs: [...i.executionLogs, step1Log] } : i))
    );

    await new Promise((r) => setTimeout(r, 1200));

    const step2Log = {
      id: `ex-2-${Date.now()}`,
      timestamp: new Date().toISOString(),
      step: 'Executing gcloud Command',
      status: 'SUCCESS' as const,
      detail: `Issued: ${selectedOption.gcloudCommand}`,
    };

    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, executionLogs: [...i.executionLogs, step2Log] } : i))
    );

    await new Promise((r) => setTimeout(r, 1000));

    const resolvedIso = new Date().toISOString();
    const finalLog = {
      id: `ex-3-${Date.now()}`,
      timestamp: resolvedIso,
      step: 'Health Verification Passed',
      status: 'SUCCESS' as const,
      detail: 'HTTP 200 OK health check verified across all GCP region endpoints. Incident RESOLVED.',
    };

    // Update Incident State to RESOLVED
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id === incidentId) {
          const updated = {
            ...i,
            status: 'RESOLVED' as const,
            authorizedBy: signoffName,
            authorizedAt: nowIso,
            resolvedAt: resolvedIso,
            selectedRemediationId: remediationOptionId,
            executionLogs: [...i.executionLogs, finalLog],
          };
          if (selectedIncident?.id === incidentId) setSelectedIncident(updated);
          return updated;
        }
        return i;
      })
    );

    // Restore target workload status back to healthy!
    setWorkloads((prev) =>
      prev.map((w) =>
        w.id === inc.workloadId
          ? {
              ...w,
              status: 'healthy',
              metrics: {
                ...w.metrics,
                cpuUsagePct: Math.min(45, w.metrics.cpuUsagePct),
                memoryUsagePct: Math.min(55, w.metrics.memoryUsagePct),
                errorRatePct: 0.01,
                latencyP99Ms: Math.max(24, w.metrics.latencyP99Ms - selectedOption.predictedImpact.latencyReductionMs),
              },
            }
          : w
      )
    );

    // Append to Audit Logs
    const auditEntry: AuditLogEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: resolvedIso,
      incidentId: inc.id,
      incidentTitle: inc.title,
      workloadName: inc.workloadName,
      actor: 'SRE Lead',
      actionTaken: selectedOption.title,
      safetyLevel: selectedOption.safetyLevel,
      status: 'SUCCESS',
      gcloudCommandExecuted: selectedOption.gcloudCommand,
      verificationCheck: 'All GCP health checks passed 200 OK. Latency & error rate restored.',
    };

    setAuditLogs((prev) => [auditEntry, ...prev]);

    setIsExecuting(false);
  };

  // Handler: Generate Post-Mortem Report
  const handleGeneratePostMortem = async (incidentId: string) => {
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;

    try {
      const res = await fetch('/api/sre/post-mortem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident: inc }),
      });

      if (res.ok) {
        const data = await res.json();
        setIncidents((prev) =>
          prev.map((i) => {
            if (i.id === incidentId) {
              const updated = { ...i, postMortemMarkdown: data.markdown };
              if (selectedIncident?.id === incidentId) setSelectedIncident(updated);
              return updated;
            }
            return i;
          })
        );
      }
    } catch (err) {
      console.error('Error generating post-mortem:', err);
    }
  };

  // Handler: Reset Demo to Initial State
  const handleResetDemo = () => {
    setWorkloads(INITIAL_WORKLOADS);
    setIncidents(INITIAL_INCIDENTS);
    setPolicies(INITIAL_GOVERNANCE_POLICIES);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSelectedIncident(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      
      {/* Top Application Navbar */}
      <Navbar
        activeIncidentsCount={activeIncidentsCount}
        criticalCount={criticalCount}
        governanceMode={governanceMode}
        onToggleGovernanceMode={() =>
          setGovernanceMode((prev) => (prev === 'guarded' ? 'autonomous' : 'guarded'))
        }
        onSimulateIncident={handleSimulateIncident}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onResetDemo={handleResetDemo}
        isSimulating={isSimulating}
      />

      {/* Primary Navigation Bar */}
      <div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12 text-xs">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveViewTab('overview')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                activeViewTab === 'overview'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Observability & Topology</span>
            </button>

            <button
              onClick={() => setActiveViewTab('governance')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                activeViewTab === 'governance'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>SRE Governance Policies</span>
            </button>

            <button
              onClick={() => setActiveViewTab('audit')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                activeViewTab === 'audit'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Compliance Audit Journal ({auditLogs.length})</span>
            </button>
          </div>

          <div className="hidden md:flex items-center space-x-2 font-mono text-[11px] text-slate-400">
            <span>Project: <strong className="text-slate-200">fintech-core-prod-940</strong></span>
            <span>•</span>
            <span>Region: <strong className="text-cyan-400">us-central1</strong></span>
          </div>
        </div>
      </div>

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeViewTab === 'overview' && (
          <OverviewDashboard
            workloads={workloads}
            incidents={incidents}
            onOpenIncidentDetails={(incident) => setSelectedIncident(incident)}
            onSimulateIncident={handleSimulateIncident}
            governanceMode={governanceMode}
          />
        )}

        {activeViewTab === 'governance' && (
          <GovernancePanel
            policies={policies}
            onTogglePolicy={(id) =>
              setPolicies((prev) =>
                prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
              )
            }
            governanceMode={governanceMode}
            onToggleGovernanceMode={() =>
              setGovernanceMode((prev) => (prev === 'guarded' ? 'autonomous' : 'guarded'))
            }
          />
        )}

        {activeViewTab === 'audit' && <AuditLogView auditLogs={auditLogs} />}
      </main>

      {/* Deep Investigation & Resolution Modal */}
      {selectedIncident && (
        <IncidentDetailsModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onInvestigateIncident={handleInvestigateIncident}
          onRunDryRun={handleRunDryRun}
          onExecuteRemediation={handleExecuteRemediation}
          onGeneratePostMortem={handleGeneratePostMortem}
          isInvestigating={isInvestigating}
          isSimulatingDryRun={isSimulatingDryRun}
          isExecuting={isExecuting}
        />
      )}

      {/* AI SRE Copilot Side Drawer */}
      <CopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        workloads={workloads}
        incidents={incidents}
      />

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-mono">
            CloudSentinel AI SRE Platform • Powered by Gemini 3.6 Flash & Google Cloud Operations API
          </span>
          <span className="text-slate-600">
            Enterprise Governance • Immutable Audit Journal • Human-in-the-Loop Safe Execution
          </span>
        </div>
      </footer>

    </div>
  );
}
