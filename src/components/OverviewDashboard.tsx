import React, { useState } from 'react';
import { GCPWorkload, Incident } from '../types';
import { WorkloadTopology } from './WorkloadTopology';
import { IncidentCard } from './IncidentCard';
import { Activity, ShieldCheck, Clock, Zap, AlertTriangle, CheckCircle2, Filter, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface OverviewDashboardProps {
  workloads: GCPWorkload[];
  incidents: Incident[];
  onOpenIncidentDetails: (incident: Incident) => void;
  onSimulateIncident: (templateIndex?: number) => void;
  governanceMode: 'guarded' | 'autonomous';
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  workloads,
  incidents,
  onOpenIncidentDetails,
  onSimulateIncident,
  governanceMode,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'open' | 'pending' | 'resolved'>('all');
  const [selectedWorkloadId, setSelectedWorkloadId] = useState<string | undefined>();

  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'DISMISSED');
  const pendingApprovalIncidents = incidents.filter((i) => i.status === 'PENDING_APPROVAL');
  const resolvedIncidents = incidents.filter((i) => i.status === 'RESOLVED');

  const filteredIncidents = incidents.filter((incident) => {
    if (selectedWorkloadId && incident.workloadId !== selectedWorkloadId) {
      return false;
    }
    if (filterTab === 'open') return incident.status === 'OPEN_INVESTIGATING' || incident.status === 'REMEDIATING';
    if (filterTab === 'pending') return incident.status === 'PENDING_APPROVAL';
    if (filterTab === 'resolved') return incident.status === 'RESOLVED';
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Top Telemetry Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Workload Health Status */}
        <motion.div whileHover={{ y: -2 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center space-x-4">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              GCP Workloads
            </div>
            <div className="text-xl font-extrabold text-slate-100 font-mono mt-0.5">
              {workloads.length} Services
            </div>
            <div className="text-[11px] text-emerald-400 font-medium mt-0.5 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>{workloads.filter((w) => w.status === 'healthy').length} Healthy</span>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Active Incidents */}
        <motion.div whileHover={{ y: -2 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center space-x-4">
          <div className={`p-3 border rounded-xl ${
            activeIncidents.length > 0
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Active Incidents
            </div>
            <div className="text-xl font-extrabold text-slate-100 font-mono mt-0.5">
              {activeIncidents.length}
            </div>
            <div className="text-[11px] text-amber-400 font-medium mt-0.5">
              {pendingApprovalIncidents.length} Pending Authorization
            </div>
          </div>
        </motion.div>

        {/* Card 3: MTTR & AI Resolution Rate */}
        <motion.div whileHover={{ y: -2 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center space-x-4">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Avg MTTR (AI SRE)
            </div>
            <div className="text-xl font-extrabold text-slate-100 font-mono mt-0.5">
              1m 42s
            </div>
            <div className="text-[11px] text-indigo-300 font-medium mt-0.5">
              98.4% AI Accuracy
            </div>
          </div>
        </motion.div>

        {/* Card 4: Governance & Audit State */}
        <motion.div whileHover={{ y: -2 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Governance Guard
            </div>
            <div className="text-sm font-bold text-emerald-300 uppercase mt-1">
              {governanceMode === 'guarded' ? 'Guarded Signoff' : 'Auto-Healing'}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              100% Audit Logged
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive Infrastructure Topology Map */}
      <WorkloadTopology
        workloads={workloads}
        selectedWorkloadId={selectedWorkloadId}
        onSelectWorkload={(id) => setSelectedWorkloadId(id === selectedWorkloadId ? undefined : id)}
      />

      {/* Incidents Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        {/* Header & Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>Incidents & AI Observability Log</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuous anomaly detection, deep root cause analysis, and authorization stream
            </p>
          </div>

          <div className="flex items-center space-x-1 bg-slate-950 p-1 border border-slate-800 rounded-xl text-xs">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterTab === 'all'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({incidents.length})
            </button>
            <button
              onClick={() => setFilterTab('open')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterTab === 'open'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Open ({incidents.filter((i) => i.status === 'OPEN_INVESTIGATING' || i.status === 'REMEDIATING').length})
            </button>
            <button
              onClick={() => setFilterTab('pending')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterTab === 'pending'
                  ? 'bg-amber-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pending ({pendingApprovalIncidents.length})
            </button>
            <button
              onClick={() => setFilterTab('resolved')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterTab === 'resolved'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Resolved ({resolvedIncidents.length})
            </button>
          </div>
        </div>

        {/* Selected Workload Filter Reset */}
        {selectedWorkloadId && (
          <div className="mb-4 bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3.5 py-2 text-xs flex items-center justify-between text-cyan-300">
            <span>
              Filtering incidents for workload:{' '}
              <strong className="text-white font-mono">{workloads.find((w) => w.id === selectedWorkloadId)?.name}</strong>
            </span>
            <button
              onClick={() => setSelectedWorkloadId(undefined)}
              className="text-cyan-400 hover:text-white text-xs underline font-semibold"
            >
              Clear Workload Filter
            </button>
          </div>
        )}

        {/* Incidents Grid */}
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2 opacity-80" />
            <h3 className="text-sm font-bold text-slate-200">No Incidents Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              All monitored Google Cloud infrastructure workloads are running nominally with zero detected anomaly breaches.
            </p>
            <button
              onClick={() => onSimulateIncident()}
              className="mt-4 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all shadow-md"
            >
              Simulate GCP Infrastructure Outage
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                onOpenDetails={onOpenIncidentDetails}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
