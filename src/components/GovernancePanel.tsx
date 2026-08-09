import React from 'react';
import { GovernancePolicy } from '../types';
import { ShieldCheck, Lock, CheckCircle2, AlertOctagon, Sliders, DollarSign, Bot } from 'lucide-react';
import { motion } from 'motion/react';

interface GovernancePanelProps {
  policies: GovernancePolicy[];
  onTogglePolicy: (policyId: string) => void;
  governanceMode: 'guarded' | 'autonomous';
  onToggleGovernanceMode: () => void;
}

export const GovernancePanel: React.FC<GovernancePanelProps> = ({
  policies,
  onTogglePolicy,
  governanceMode,
  onToggleGovernanceMode,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>SRE Governance & Safe Execution Guardrails</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Define authorization policies, multi-signature signoffs, and auto-remediation thresholds for GCP workloads
          </p>
        </div>

        {/* Mode Switch Banner */}
        <div className="flex items-center space-x-3 bg-slate-950 p-2 border border-slate-800 rounded-xl text-xs">
          <span className="text-slate-400 font-medium">Global Agent Mode:</span>
          <button
            onClick={onToggleGovernanceMode}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              governanceMode === 'guarded'
                ? 'bg-cyan-600 text-white'
                : 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
            }`}
          >
            {governanceMode === 'guarded' ? 'Guarded Approval' : 'Auto-Healing Autonomous'}
          </button>
        </div>
      </div>

      {/* Mode Description Box */}
      <div className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start space-x-3 ${
        governanceMode === 'guarded'
          ? 'bg-cyan-950/20 border-cyan-500/30 text-cyan-200'
          : 'bg-indigo-950/20 border-indigo-500/30 text-indigo-200'
      }`}>
        <Bot className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold block text-slate-100 mb-0.5">
            {governanceMode === 'guarded'
              ? 'Guarded Approval Mode Active'
              : 'Auto-Healing Autonomous Mode Active'}
          </strong>
          <span>
            {governanceMode === 'guarded'
              ? 'The AI Agent autonomously performs continuous observability, parses logs, and runs root cause analysis, but pauses for explicit human SRE authorization before executing gcloud remediation commands.'
              : 'Low-risk actions (container resource hot-scaling, pod restarts) will auto-execute without human wait. High-risk actions (database failovers, IAM modifications) still enforce signoff.'}
          </span>
        </div>
      </div>

      {/* Governance Policies Table */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Active Governance Rules & Risk Tiers
        </h3>

        <div className="grid grid-cols-1 gap-3">
          {policies.map((policy) => (
            <motion.div
              key={policy.id}
              whileHover={{ x: 2 }}
              className={`bg-slate-950 border rounded-xl p-4 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                policy.enabled ? 'border-slate-800' : 'border-slate-900 opacity-60'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                    policy.safetyLevel === 'AUTO_SAFE'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : policy.safetyLevel === 'REQUIRES_APPROVAL'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {policy.safetyLevel.replace('_', ' ')}
                  </span>
                  <h4 className="text-xs font-bold text-slate-100">{policy.name}</h4>
                </div>
                <p className="text-xs text-slate-400">{policy.ruleDescription}</p>
                <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-mono mt-1">
                  <span>Target Workloads: {policy.workloadTypes.join(', ').toUpperCase()}</span>
                  <span>•</span>
                  <span>Max Cost Impact: ${policy.maxCostImpactHourUSD}/hr</span>
                </div>
              </div>

              <button
                onClick={() => onTogglePolicy(policy.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all shrink-0 ${
                  policy.enabled
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {policy.enabled ? 'Policy Enforced' : 'Disabled'}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
