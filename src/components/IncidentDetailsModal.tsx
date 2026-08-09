import React, { useState } from 'react';
import { Incident, RemediationOption } from '../types';
import {
  X,
  Search,
  Cpu,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Play,
  FileText,
  AlertTriangle,
  Code,
  Zap,
  Activity,
  Bot,
  Copy,
  Check,
  Download,
  AlertOctagon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IncidentDetailsModalProps {
  incident: Incident;
  onClose: () => void;
  onInvestigateIncident: (incidentId: string) => Promise<void>;
  onRunDryRun: (incidentId: string, remediationOption: RemediationOption) => Promise<void>;
  onExecuteRemediation: (incidentId: string, remediationOptionId: string, signoffName: string) => Promise<void>;
  onGeneratePostMortem: (incidentId: string) => Promise<void>;
  isInvestigating: boolean;
  isSimulatingDryRun: boolean;
  isExecuting: boolean;
}

export const IncidentDetailsModal: React.FC<IncidentDetailsModalProps> = ({
  incident,
  onClose,
  onInvestigateIncident,
  onRunDryRun,
  onExecuteRemediation,
  onGeneratePostMortem,
  isInvestigating,
  isSimulatingDryRun,
  isExecuting,
}) => {
  const [activeTab, setActiveTab] = useState<'telemetry' | 'rca' | 'remediation' | 'execution' | 'postmortem'>('rca');
  const [selectedRemediationId, setSelectedRemediationId] = useState<string>(
    incident.remediationOptions?.[0]?.id || ''
  );
  const [signoffName, setSignoffName] = useState<string>('SRE Lead (prabakar2218@gmail.com)');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedPostMortem, setCopiedPostMortem] = useState<boolean>(false);

  const selectedOption = incident.remediationOptions?.find((o) => o.id === selectedRemediationId) || incident.remediationOptions?.[0];

  const handleCopyCommand = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyPostMortem = (md: string) => {
    navigator.clipboard.writeText(md);
    setCopiedPostMortem(true);
    setTimeout(() => setCopiedPostMortem(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-xl border ${
                incident.severity === 'CRITICAL'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}>
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-slate-400">{incident.id}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-xs font-semibold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
                    {incident.workloadName}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                    incident.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {incident.severity}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-100 mt-0.5">{incident.title}</h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="bg-slate-950/60 px-6 border-b border-slate-800 flex items-center space-x-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('rca')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
                activeTab === 'rca'
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>1. AI Investigation & RCA</span>
            </button>

            <button
              onClick={() => setActiveTab('remediation')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
                activeTab === 'remediation'
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>2. Remediation & Dry-Run</span>
            </button>

            <button
              onClick={() => setActiveTab('execution')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
                activeTab === 'execution'
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>3. Governance & Execution</span>
            </button>

            <button
              onClick={() => setActiveTab('telemetry')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
                activeTab === 'telemetry'
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Cloud Logging & Metrics</span>
            </button>

            <button
              onClick={() => setActiveTab('postmortem')}
              className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
                activeTab === 'postmortem'
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Post-Mortem Journal</span>
            </button>
          </div>

          {/* Modal Body Content with Motion Tab Switching */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
            >
              {/* TAB 1: AI Root Cause Analysis (RCA) */}
              {activeTab === 'rca' && (
                <div className="space-y-6">
                  {/* Trigger Re-investigation Action Banner */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-slate-200 flex items-center space-x-2">
                        <Bot className="w-4 h-4 text-cyan-400" />
                        <span>Gemini AI Agent Observability Diagnosis</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Continuously correlates Cloud Logging stack traces, trace spans, and Cloud Monitoring time-series metrics.
                      </p>
                    </div>
                    <button
                      disabled={isInvestigating}
                      onClick={() => onInvestigateIncident(incident.id)}
                      className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-md transition-all flex items-center space-x-1.5 shrink-0 disabled:opacity-50"
                    >
                      <Search className={`w-3.5 h-3.5 ${isInvestigating ? 'animate-spin' : ''}`} />
                      <span>{isInvestigating ? 'Analyzing Telemetry...' : 'Re-Run Deep AI Investigation'}</span>
                    </button>
                  </div>

                  {/* RCA Summary Card */}
                  {incident.rootCauseAnalysis ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left Column: Root Cause & Trigger */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                              Probable Root Cause Hypothesis
                            </span>
                            <p className="text-sm font-medium text-slate-100 leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800">
                              {incident.rootCauseAnalysis.probableCause}
                            </p>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                              Investigation Summary
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {incident.rootCauseAnalysis.summary}
                            </p>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                              Root Trigger Event
                            </span>
                            <p className="text-xs font-mono text-amber-300/90 bg-amber-950/20 p-2.5 rounded-lg border border-amber-500/20">
                              {incident.rootCauseAnalysis.triggerEvent}
                            </p>
                          </div>
                        </div>

                        {/* Step-by-Step AI Reasoning Steps */}
                        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center space-x-2">
                            <Activity className="w-4 h-4 text-cyan-400" />
                            <span>AI Diagnostic Reasoning Steps</span>
                          </h4>
                          <div className="space-y-2.5">
                            {incident.rootCauseAnalysis.investigationSteps.map((step, idx) => (
                              <div key={idx} className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs flex items-start space-x-3">
                                <span className="font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded text-[10px]">
                                  {step.source}
                                </span>
                                <div className="flex-1">
                                  <span className="font-bold text-slate-200 block">{step.title}</span>
                                  <p className="text-slate-400 text-[11px] mt-0.5">{step.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Confidence Score & Affected Services */}
                      <div className="space-y-4">
                        {/* Confidence Score Card */}
                        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-cyan-500/30 rounded-xl p-5 text-center">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            AI Model Confidence
                          </span>
                          <div className="text-4xl font-extrabold text-cyan-400 font-mono my-2">
                            {incident.rootCauseAnalysis.confidenceScore}%
                          </div>
                          <p className="text-[11px] text-slate-400">
                            High probability match across log signatures and trace spans
                          </p>
                        </div>

                        {/* Affected Infrastructure Components */}
                        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                            Affected GCP Services
                          </h4>
                          <div className="space-y-1.5">
                            {incident.rootCauseAnalysis.affectedComponents.map((comp, idx) => (
                              <div key={idx} className="text-xs font-mono bg-slate-900 text-slate-300 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-center space-x-2">
                                <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                                <span>{comp}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
                      <Bot className="w-10 h-10 text-cyan-400 mx-auto mb-2 opacity-80" />
                      <h3 className="text-sm font-bold text-slate-200">AI Analysis Ready</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Click below to trigger Gemini AI investigation on this incident's log stream and metric anomalies.
                      </p>
                      <button
                        disabled={isInvestigating}
                        onClick={() => onInvestigateIncident(incident.id)}
                        className="mt-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all"
                      >
                        Run Deep AI Investigation
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Remediation & Dry-Run Simulator */}
              {activeTab === 'remediation' && (
                <div className="space-y-6">
                  {/* Proposed Remediation Options Selector */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>AI Recommended Remediation Plans</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(incident.remediationOptions || []).map((option) => {
                        const isSelected = option.id === selectedRemediationId;
                        return (
                          <div
                            key={option.id}
                            onClick={() => setSelectedRemediationId(option.id)}
                            className={`border rounded-xl p-4 cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-slate-900 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                                : 'bg-slate-950/60 border-slate-800 hover:bg-slate-900'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                                option.safetyLevel === 'AUTO_SAFE'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              }`}>
                                {option.safetyLevel.replace('_', ' ')}
                              </span>
                              <span className="text-xs text-cyan-400 font-mono font-semibold">
                                -{option.predictedImpact.latencyReductionMs}ms Latency
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-100 mb-1">{option.title}</h4>
                            <p className="text-[11px] text-slate-400 line-clamp-2">{option.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Remediation Detail Workbench */}
                  {selectedOption && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
                      {/* Top Impact Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-center">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-semibold">Latency Impact</span>
                          <div className="text-sm font-bold text-emerald-400 font-mono">-{selectedOption.predictedImpact.latencyReductionMs} ms</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-semibold">Error Reduction</span>
                          <div className="text-sm font-bold text-emerald-400 font-mono">-{selectedOption.predictedImpact.errorRateReductionPct}%</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-semibold">Est. Recovery Time</span>
                          <div className="text-sm font-bold text-cyan-400 font-mono">{selectedOption.predictedImpact.estimatedRecoveryTimeSec}s</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-semibold">Risk Score</span>
                          <div className="text-sm font-bold text-amber-400 font-mono">{selectedOption.predictedImpact.riskScorePct}%</div>
                        </div>
                      </div>

                      {/* gcloud Command Preview */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Executable gcloud CLI Command</span>
                          </span>
                          <button
                            onClick={() => handleCopyCommand(selectedOption.gcloudCommand)}
                            className="text-slate-400 hover:text-cyan-300 text-xs flex items-center space-x-1"
                          >
                            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="bg-slate-900 text-cyan-300 p-3 rounded-lg border border-slate-800 text-xs font-mono overflow-x-auto">
                          {selectedOption.gcloudCommand}
                        </pre>
                      </div>

                      {/* Terraform Diff if present */}
                      {selectedOption.terraformDiff && (
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5 flex items-center space-x-1.5">
                            <Code className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Terraform Infrastructure-as-Code Spec Diff</span>
                          </span>
                          <pre className="bg-slate-900 text-slate-300 p-3 rounded-lg border border-slate-800 text-xs font-mono overflow-x-auto">
                            {selectedOption.terraformDiff}
                          </pre>
                        </div>
                      )}

                      {/* AI Dry-Run Simulation Button */}
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Run AI Dry-Run safety validation prior to authorizing execution.
                        </span>
                        <button
                          disabled={isSimulatingDryRun}
                          onClick={() => onRunDryRun(incident.id, selectedOption)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg text-xs transition-all shadow-md flex items-center space-x-1.5 disabled:opacity-50"
                        >
                          <Zap className={`w-3.5 h-3.5 ${isSimulatingDryRun ? 'animate-spin' : ''}`} />
                          <span>{isSimulatingDryRun ? 'Simulating Blast Radius...' : 'Run AI Dry-Run Simulation'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Governance & Execution */}
              {activeTab === 'execution' && (
                <div className="space-y-6">
                  {/* Governance Authorization Form */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                    <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm border-b border-slate-800 pb-3">
                      <ShieldCheck className="w-5 h-5" />
                      <span>SRE Human-in-the-Loop Governance Authorization</span>
                    </div>

                    <p className="text-xs text-slate-300">
                      Execution requires authorization by an authorized SRE Lead in compliance with company GCP Governance Policy.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-400 font-semibold mb-1">Authorization Signature (SRE Lead)</label>
                        <input
                          type="text"
                          value={signoffName}
                          onChange={(e) => setSignoffName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:border-cyan-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-semibold mb-1">Target Action Plan</label>
                        <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-cyan-300 font-semibold line-clamp-1">
                          {selectedOption?.title || 'Selected Remediation Action'}
                        </div>
                      </div>
                    </div>

                    {/* Authorize & Execute Button */}
                    <div className="pt-2 flex justify-end">
                      <button
                        disabled={isExecuting || incident.status === 'RESOLVED' || !selectedOption}
                        onClick={() => selectedOption && onExecuteRemediation(incident.id, selectedOption.id, signoffName)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50"
                      >
                        <Play className={`w-4 h-4 fill-current ${isExecuting ? 'animate-spin' : ''}`} />
                        <span>{isExecuting ? 'Executing gcloud Commands...' : incident.status === 'RESOLVED' ? 'Incident Resolved' : 'Authorize & Execute Action'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Execution Terminal Logs */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center space-x-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <span>Live Execution Audit Logs</span>
                    </h4>

                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 space-y-2 max-h-60 overflow-y-auto">
                      {(incident.executionLogs || []).length === 0 ? (
                        <div className="text-slate-500 text-center py-4 italic">
                          No commands executed yet. Click 'Authorize & Execute Action' above to begin.
                        </div>
                      ) : (
                        incident.executionLogs.map((log) => (
                          <div key={log.id} className="flex items-start space-x-2 border-b border-slate-900/60 pb-1.5">
                            <span className="text-slate-500 text-[10px] shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                              log.status === 'SUCCESS' ? 'bg-emerald-950 text-emerald-400' : 'bg-cyan-950 text-cyan-400'
                            }`}>
                              {log.step}
                            </span>
                            <span className="text-slate-200">{log.detail}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Cloud Logging & Metrics Observability */}
              {activeTab === 'telemetry' && (
                <div className="space-y-6">
                  {/* Cloud Logging Error Stream */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center space-x-2">
                      <Terminal className="w-4 h-4 text-cyan-400" />
                      <span>Cloud Logging Telemetry Stream</span>
                    </h3>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-2 max-h-64 overflow-y-auto">
                      {incident.logsSnippet.map((logLine, idx) => (
                        <div
                          key={idx}
                          className={`p-2 rounded border ${
                            logLine.includes('severe') || logLine.includes('error')
                              ? 'bg-rose-950/30 border-rose-500/30 text-rose-300'
                              : logLine.includes('warning')
                              ? 'bg-amber-950/30 border-amber-500/30 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        >
                          {logLine}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Anomaly Summary Card */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <span className="text-xs font-bold text-slate-400 block mb-1">
                      Cloud Monitoring Metric Anomaly Summary
                    </span>
                    <p className="text-sm font-mono text-cyan-300 font-bold bg-slate-900 p-3 rounded-lg border border-slate-800">
                      {incident.metricAnomalySummary}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 5: Post-Mortem Journal */}
              {activeTab === 'postmortem' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <div>
                      <h3 className="text-xs font-bold text-slate-100">AI Incident Post-Mortem Report</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Generate an official Markdown post-mortem document powered by Gemini AI.
                      </p>
                    </div>
                    <button
                      onClick={() => onGeneratePostMortem(incident.id)}
                      className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-md transition-all flex items-center space-x-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Generate Post-Mortem</span>
                    </button>
                  </div>

                  {incident.postMortemMarkdown ? (
                    <div className="space-y-2">
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleCopyPostMortem(incident.postMortemMarkdown || '')}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-300 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors"
                        >
                          {copiedPostMortem ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedPostMortem ? 'Copied Markdown' : 'Copy Markdown'}</span>
                        </button>
                      </div>
                      <pre className="bg-slate-950 text-slate-200 p-5 rounded-xl border border-slate-800 text-xs font-mono leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                        {incident.postMortemMarkdown}
                      </pre>
                    </div>
                  ) : (
                    <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
                      <FileText className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                      <p className="text-xs text-slate-400">
                        Click 'Generate Post-Mortem' to compile timeline, root cause analysis, and preventative recommendations.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
