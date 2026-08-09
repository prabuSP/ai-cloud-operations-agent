import React, { useState } from 'react';
import { AuditLogEntry } from '../types';
import { ShieldCheck, Search, Download, Terminal, CheckCircle2, User, Bot } from 'lucide-react';
import { motion } from 'motion/react';

interface AuditLogViewProps {
  auditLogs: AuditLogEntry[];
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ auditLogs }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.incidentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.workloadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actionTaken.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.gcloudCommandExecuted.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `cloudsentinel_sre_audit_log_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>Immutable SRE Compliance & Audit Journal</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Tamper-proof record of all AI investigations, human signoffs, gcloud executions, and verification checks
          </p>
        </div>

        <button
          onClick={handleExportJSON}
          className="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 font-medium px-3.5 py-1.5 rounded-lg text-xs transition-all flex items-center space-x-1.5 shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Audit Log (JSON)</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Search by incident title, workload, gcloud command, or actor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 outline-none"
        />
      </div>

      {/* Audit Entries List */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl text-slate-500 text-xs">
            No matching audit log entries found.
          </div>
        ) : (
          filteredLogs.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-cyan-400">{entry.id}</span>
                  <span>•</span>
                  <span className="font-mono text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
                  <span>•</span>
                  <span className="flex items-center space-x-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-200">
                    {entry.actor === 'AI Agent' ? <Bot className="w-3 h-3 text-cyan-400" /> : <User className="w-3 h-3 text-amber-400" />}
                    <span>{entry.actor}</span>
                  </span>
                </div>

                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase">
                  {entry.status}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 text-xs">{entry.actionTaken}</h4>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Target Workload: <strong className="text-slate-200">{entry.workloadName}</strong> | Incident: {entry.incidentTitle}
                </p>
              </div>

              {entry.gcloudCommandExecuted && (
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800/80 font-mono text-[11px] text-cyan-300 flex items-center space-x-2 overflow-x-auto">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{entry.gcloudCommandExecuted}</span>
                </div>
              )}

              <div className="text-[11px] text-emerald-400/90 font-mono flex items-center space-x-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verification Check: {entry.verificationCheck}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};
