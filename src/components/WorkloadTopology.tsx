import React, { useState } from 'react';
import { GCPWorkload } from '../types';
import {
  Server,
  Database,
  Cloud,
  Radio,
  Shield,
  HardDrive,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  TrendingUp,
  BarChart2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface WorkloadTopologyProps {
  workloads: GCPWorkload[];
  onSelectWorkload?: (workloadId: string) => void;
  selectedWorkloadId?: string;
}

// Generate mock historical telemetry data for charts
const generateMetricHistory = (currentLatency: number, errorRate: number, cpu: number) => {
  const times = ['10m ago', '8m ago', '6m ago', '4m ago', '2m ago', 'Now'];
  return times.map((time, idx) => {
    const factor = idx === 5 ? 1 : 0.6 + idx * 0.08;
    return {
      time,
      latency: Math.round(currentLatency * (0.8 + Math.sin(idx) * 0.2) * factor),
      errorRate: Number((errorRate * (0.7 + idx * 0.1) * factor).toFixed(2)),
      cpu: Math.min(100, Math.round(cpu * (0.85 + Math.cos(idx) * 0.15) * factor)),
    };
  });
};

export const WorkloadTopology: React.FC<WorkloadTopologyProps> = ({
  workloads,
  onSelectWorkload,
  selectedWorkloadId,
}) => {
  const [showChartForId, setShowChartForId] = useState<string | null>(null);

  const getIconForType = (type: GCPWorkload['type']) => {
    switch (type) {
      case 'gke':
        return <Server className="w-5 h-5 text-cyan-400" />;
      case 'cloud_run':
        return <Cloud className="w-5 h-5 text-blue-400" />;
      case 'cloud_sql':
        return <Database className="w-5 h-5 text-emerald-400" />;
      case 'pubsub':
        return <Radio className="w-5 h-5 text-purple-400" />;
      case 'load_balancer':
        return <HardDrive className="w-5 h-5 text-amber-400" />;
      case 'iam':
        return <Shield className="w-5 h-5 text-rose-400" />;
      default:
        return <Server className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: GCPWorkload['status']) => {
    switch (status) {
      case 'healthy':
        return (
          <span className="flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Healthy</span>
          </span>
        );
      case 'degraded':
        return (
          <span className="flex items-center space-x-1.5 text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Degraded</span>
          </span>
        );
      case 'critical':
        return (
          <span className="flex items-center space-x-1.5 text-[11px] font-bold text-rose-300 bg-rose-500/20 border border-rose-500/40 px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
            <AlertOctagon className="w-3 h-3 text-rose-400" />
            <span>Critical</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-semibold text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-full">
            Maintenance
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5 relative overflow-hidden">
      
      {/* Background Ambient Glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400">
              <Activity className="w-4 h-4" />
            </div>
            <span>Google Cloud Infrastructure & Dependency Mesh</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time inter-service request routing, live P99 latency telemetry, and anomaly detection
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
            <span className="font-medium text-slate-300">Healthy ({workloads.filter((w) => w.status === 'healthy').length})</span>
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50"></span>
            <span className="font-medium text-slate-300">Degraded ({workloads.filter((w) => w.status === 'degraded').length})</span>
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50 animate-ping"></span>
            <span className="font-bold text-rose-400">Critical ({workloads.filter((w) => w.status === 'critical').length})</span>
          </span>
        </div>
      </div>

      {/* Infrastructure Architectural Layer Diagram / Visual Flow */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 text-xs">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="flex items-center space-x-1 text-cyan-400 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Service Flow Pipeline</span>
          </span>
          <span className="text-slate-500">Auto-routed via Google Cloud Armor & Load Balancers</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg text-[11px] font-mono">
          <div className="flex items-center space-x-2 text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>1. Edge Ingress (GCP LB)</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:block" />
          <div className="flex items-center space-x-2 text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>2. Microservices (Cloud Run / GKE)</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:block" />
          <div className="flex items-center space-x-2 text-purple-300">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span>3. Async Event Pipeline (Pub/Sub)</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:block" />
          <div className="flex items-center space-x-2 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>4. Database Persistence (Cloud SQL)</span>
          </div>
        </div>
      </div>

      {/* Grid of Workload Cards with Animated Motion */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workloads.map((wl) => {
          const isSelected = selectedWorkloadId === wl.id;
          const isChartOpen = showChartForId === wl.id;
          const historyData = generateMetricHistory(wl.metrics.latencyP99Ms, wl.metrics.errorRatePct, wl.metrics.cpuUsagePct);

          return (
            <motion.div
              key={wl.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onSelectWorkload && onSelectWorkload(wl.id)}
              className={`border rounded-xl p-4 transition-all cursor-pointer relative overflow-hidden group ${
                isSelected
                  ? 'bg-slate-800/95 border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50'
                  : wl.status === 'critical'
                  ? 'bg-rose-950/20 border-rose-500/50 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/10'
                  : wl.status === 'degraded'
                  ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/10'
                  : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-600'
              }`}
            >
              {/* Top Card Header */}
              <div className="flex items-start justify-between mb-2.5">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-slate-900 border border-slate-700/80 rounded-xl shadow-inner group-hover:scale-105 transition-transform">
                    {getIconForType(wl.type)}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                      {wl.name}
                    </h3>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono mt-0.5">
                      <span className="text-slate-300">{wl.region}</span>
                      <span>•</span>
                      <span>{wl.version}</span>
                    </div>
                  </div>
                </div>
                {getStatusBadge(wl.status)}
              </div>

              {/* Real-time Metrics Snapshot */}
              <div className="grid grid-cols-3 gap-2 my-3 text-[11px] bg-slate-950/80 rounded-xl p-2.5 border border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">CPU</span>
                  <span className={`font-mono font-bold ${wl.metrics.cpuUsagePct > 85 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {wl.metrics.cpuUsagePct}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">RAM</span>
                  <span className={`font-mono font-bold ${wl.metrics.memoryUsagePct > 85 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {wl.metrics.memoryUsagePct}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">P99 Latency</span>
                  <span className={`font-mono font-bold ${
                    wl.metrics.latencyP99Ms > 1000 ? 'text-rose-400 animate-pulse' : wl.metrics.latencyP99Ms > 300 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {wl.metrics.latencyP99Ms}ms
                  </span>
                </div>
              </div>

              {/* Dependencies Footer & Expand Telemetry Chart Toggle */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500">Error Rate:</span>
                  <span className={`font-mono font-bold ${
                    wl.metrics.errorRatePct > 5 ? 'text-rose-400' : wl.metrics.errorRatePct > 1 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {wl.metrics.errorRatePct}%
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowChartForId(isChartOpen ? null : wl.id);
                  }}
                  className="text-[10px] text-cyan-400 hover:text-white font-semibold flex items-center space-x-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md transition-colors"
                >
                  <BarChart2 className="w-3 h-3 text-cyan-400" />
                  <span>Telemetry</span>
                  {isChartOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>

              {/* Collapsible Sparkline Telemetry Chart View */}
              <AnimatePresence>
                {isChartOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 pt-3 border-t border-slate-800 overflow-hidden"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                      <span>P99 Latency Trend (Last 10 Min)</span>
                      <span className="text-cyan-400 font-bold">{wl.metrics.latencyP99Ms}ms</span>
                    </div>
                    <div className="h-20 w-full bg-slate-950/90 rounded-lg p-1 border border-slate-800/80">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id={`grad-${wl.id}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={wl.status === 'critical' ? '#f43f5e' : '#06b6d4'} stopOpacity={0.4} />
                              <stop offset="95%" stopColor={wl.status === 'critical' ? '#f43f5e' : '#06b6d4'} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 8 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#64748b', fontSize: 8 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '10px' }}
                            itemStyle={{ color: '#38bdf8' }}
                          />
                          <Area
                            type="monotone"
                            dataKey="latency"
                            stroke={wl.status === 'critical' ? '#f43f5e' : '#06b6d4'}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill={`url(#grad-${wl.id})`}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          );
        })}
      </div>

    </div>
  );
};
