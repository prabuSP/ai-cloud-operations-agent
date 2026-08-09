import React from 'react';
import { ShieldCheck, Activity, AlertTriangle, Bot, Cpu, Zap, RefreshCw, MessageSquareCode } from 'lucide-react';
import { Incident } from '../types';

interface NavbarProps {
  activeIncidentsCount: number;
  criticalCount: number;
  governanceMode: 'guarded' | 'autonomous';
  onToggleGovernanceMode: () => void;
  onSimulateIncident: (templateIndex?: number) => void;
  onOpenCopilot: () => void;
  onResetDemo: () => void;
  isSimulating: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeIncidentsCount,
  criticalCount,
  governanceMode,
  onToggleGovernanceMode,
  onSimulateIncident,
  onOpenCopilot,
  onResetDemo,
  isSimulating,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-2 rounded-xl shadow-inner border border-cyan-400/30">
            <ShieldCheck className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white">CloudSentinel</span>
              <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs px-2 py-0.5 rounded-full font-mono">
                GCP AI-SRE
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Autonomous Observability, Root Cause Investigation & Governance
            </p>
          </div>
        </div>

        {/* Live Agent Pulse & Status Badges */}
        <div className="hidden md:flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700/60 rounded-full px-3 py-1 text-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-mono">Sentinel Pulse: </span>
            <span className="text-emerald-400 font-medium">Monitoring 7 GCP Workloads</span>
          </div>

          {/* Active Incident Alert Pill */}
          {activeIncidentsCount > 0 && (
            <div className={`flex items-center space-x-1.5 border rounded-full px-3 py-1 text-xs font-semibold ${
              criticalCount > 0 
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse' 
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{activeIncidentsCount} Active {activeIncidentsCount === 1 ? 'Incident' : 'Incidents'}</span>
            </div>
          )}
        </div>

        {/* Governance Toggle & Action Controls */}
        <div className="flex items-center space-x-3">
          
          {/* Governance Mode Button */}
          <button
            onClick={onToggleGovernanceMode}
            title="Toggle Governance Mode (Guarded Human-in-the-loop vs Autonomous Auto-healing)"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              governanceMode === 'guarded'
                ? 'bg-slate-800 border-slate-700 text-cyan-300 hover:bg-slate-700'
                : 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300 hover:bg-indigo-900/80 shadow-sm shadow-indigo-500/20'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Mode:</span>
            <span className="font-semibold uppercase tracking-wider text-[10px]">
              {governanceMode === 'guarded' ? 'Guarded Approval' : 'Auto-Healing'}
            </span>
          </button>

          {/* Simulate GCP Incident Dropdown Trigger */}
          <div className="relative group">
            <button
              disabled={isSimulating}
              onClick={() => onSimulateIncident()}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-medium px-3 py-1.5 rounded-lg text-xs shadow-sm transition-all disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{isSimulating ? 'Injecting Anomaly...' : 'Simulate Incident'}</span>
            </button>

            {/* Quick Simulation Options Menu */}
            <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                Trigger GCP Incident Scenario
              </div>
              <button
                onClick={() => onSimulateIncident(0)}
                className="w-full text-left px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-md transition-colors flex flex-col"
              >
                <span className="font-semibold text-amber-400">GKE Pod CrashLoopBackOff</span>
                <span className="text-[10px] text-slate-500">NullPointerException in payment-service</span>
              </button>
              <button
                onClick={() => onSimulateIncident(1)}
                className="w-full text-left px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-md transition-colors flex flex-col"
              >
                <span className="font-semibold text-orange-400">Pub/Sub Dead Letter Backlog</span>
                <span className="text-[10px] text-slate-500">18,400 unacked order messages</span>
              </button>
              <button
                onClick={() => onSimulateIncident(2)}
                className="w-full text-left px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-md transition-colors flex flex-col"
              >
                <span className="font-semibold text-rose-400">IAM Key Leak & Storage Drift</span>
                <span className="text-[10px] text-slate-500">Unauthorized key + public bucket permissions</span>
              </button>
            </div>
          </div>

          {/* AI Copilot Chat Trigger */}
          <button
            onClick={onOpenCopilot}
            className="flex items-center space-x-1.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            title="Open AI SRE Copilot Chat"
          >
            <MessageSquareCode className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">SRE Copilot</span>
          </button>

          {/* Reset Demo Button */}
          <button
            onClick={onResetDemo}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Reset All Workloads & Incidents to Initial State"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

        </div>

      </div>
    </header>
  );
};
