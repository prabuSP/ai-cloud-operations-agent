import React from 'react';
import { Incident } from '../types';
import { AlertCircle, AlertOctagon, CheckCircle2, Clock, Cpu, Play, Search, ShieldCheck, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface IncidentCardProps {
  incident: Incident;
  onOpenDetails: (incident: Incident) => void;
  onQuickRemediate?: (incident: Incident) => void;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onOpenDetails,
}) => {
  const getSeverityBadge = (severity: Incident['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider flex items-center space-x-1 animate-pulse shadow-sm shadow-rose-500/20">
            <AlertOctagon className="w-3 h-3 text-rose-400" />
            <span>CRITICAL</span>
          </span>
        );
      case 'HIGH':
        return (
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider flex items-center space-x-1 shadow-sm">
            <AlertCircle className="w-3 h-3 text-amber-400" />
            <span>HIGH</span>
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
            MEDIUM
          </span>
        );
      default:
        return (
          <span className="bg-slate-700/50 text-slate-300 border border-slate-600 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
            LOW
          </span>
        );
    }
  };

  const getStatusBadge = (status: Incident['status']) => {
    switch (status) {
      case 'OPEN_INVESTIGATING':
        return (
          <span className="text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center space-x-1.5 shadow-sm">
            <Search className="w-3 h-3 animate-spin text-cyan-400" />
            <span>AI Investigating</span>
          </span>
        );
      case 'PENDING_APPROVAL':
        return (
          <span className="text-amber-400 bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center space-x-1.5 shadow-sm">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Pending Authorization</span>
          </span>
        );
      case 'REMEDIATING':
        return (
          <span className="text-indigo-400 bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center space-x-1.5 animate-pulse shadow-sm">
            <Play className="w-3 h-3 fill-current text-indigo-400" />
            <span>Executing Remediation</span>
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center space-x-1.5 shadow-sm">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Resolved</span>
          </span>
        );
      default:
        return (
          <span className="text-slate-400 bg-slate-800 border border-slate-700 text-[11px] font-medium px-2.5 py-0.5 rounded-lg">
            Dismissed
          </span>
        );
    }
  };

  const formattedDate = new Date(incident.detectedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={`border rounded-2xl p-5 transition-all shadow-md hover:shadow-xl relative overflow-hidden group ${
        incident.status === 'RESOLVED'
          ? 'bg-slate-900/50 border-slate-800 opacity-85'
          : incident.severity === 'CRITICAL'
          ? 'bg-slate-900 border-rose-500/40 hover:border-rose-500/80 shadow-rose-950/20'
          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Subtle Glow Strip for Critical/Pending */}
      {incident.severity === 'CRITICAL' && incident.status !== 'RESOLVED' && (
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 animate-pulse"></div>
      )}

      {/* Top Banner Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getSeverityBadge(incident.severity)}
          <span className="text-slate-400 text-xs font-mono font-bold">{incident.id}</span>
          <span className="text-slate-600 text-xs">•</span>
          <span className="text-slate-400 text-xs font-mono">{formattedDate}</span>
        </div>
        {getStatusBadge(incident.status)}
      </div>

      {/* Title & Description */}
      <h3 className="text-sm font-bold text-slate-100 mb-1 line-clamp-1 group-hover:text-cyan-300 transition-colors">
        {incident.title}
      </h3>
      <p className="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">
        {incident.description}
      </p>

      {/* Metric Anomaly Highlight Box */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 mb-4 font-mono text-[11px] text-cyan-300/90 flex items-center space-x-2">
        <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
        <span className="truncate">{incident.metricAnomalySummary}</span>
      </div>

      {/* AI Root Cause Hypothesis Preview */}
      {incident.rootCauseAnalysis && (
        <div className="mb-4 bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3 text-xs text-slate-300">
          <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400 mb-1">
            <span className="flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AI Root Cause Hypothesis</span>
            </span>
            <span className="bg-cyan-500/20 px-2 py-0.5 rounded text-[10px] font-mono">
              {incident.rootCauseAnalysis.confidenceScore}% Confidence
            </span>
          </div>
          <p className="line-clamp-2 text-slate-300/90 text-[11px]">
            {incident.rootCauseAnalysis.probableCause}
          </p>
        </div>
      )}

      {/* Bottom Footer Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
        <div className="text-slate-500 text-[11px]">
          Workload: <span className="text-slate-200 font-bold font-mono">{incident.workloadName}</span>
        </div>

        <button
          onClick={() => onOpenDetails(incident)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-3.5 py-1.5 rounded-lg transition-all shadow-sm flex items-center space-x-1.5 text-xs group-hover:shadow-cyan-500/20"
        >
          <span>{incident.status === 'RESOLVED' ? 'View Post-Mortem' : 'Investigate & Resolve'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </motion.div>
  );
};
