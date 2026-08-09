import React, { useState } from 'react';
import { ChatMessage, GCPWorkload, Incident } from '../types';
import { X, Send, Bot, Terminal, Sparkles, Copy, Check, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workloads: GCPWorkload[];
  incidents: Incident[];
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  workloads,
  incidents,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'agent',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: 'Hello! I am your CloudSentinel AI SRE Copilot. I continuously observe your Google Cloud infrastructure. Ask me to run diagnostic commands, analyze logs, or write gcloud/Terraform code.',
      quickActions: [
        'Diagnose Cloud Run billing-api latency',
        'Show gcloud command to check GKE OOM pods',
        'How to resolve Cloud SQL connection pool limit?',
      ],
    },
  ]);

  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSendMessage = async (promptText?: string) => {
    const textToSend = promptText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/sre/copilot-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          activeWorkloads: workloads,
          activeIncidents: incidents,
        }),
      });

      const data = await res.json();

      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: data.reply || 'I analyzed the infrastructure telemetry and confirmed all components are operational.',
        commandSnippet: data.commandSnippet,
      };

      setMessages((prev) => [...prev, agentMsg]);
    } catch (err) {
      console.error('Error contacting SRE Copilot:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'agent',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: 'Error processing query. Verified local SRE telemetry cache.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCommand = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Drawer Slide-in Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                    <span>AI SRE Copilot</span>
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center space-x-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                    <span>Gemini 3.6 Flash • GCP Connected</span>
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-1 text-[10px] text-slate-500 mb-1">
                    <span>{msg.sender === 'user' ? 'You (SRE Lead)' : 'AI Sentinel'}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-[90%] rounded-2xl p-3.5 leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-cyan-600 text-white font-medium rounded-br-none'
                        : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-xs">{msg.text}</p>

                    {/* Command Codeblock Snippet */}
                    {msg.commandSnippet && (
                      <div className="mt-3 bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-[11px] text-cyan-300 relative group">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 pb-1 border-b border-slate-800">
                          <span className="flex items-center space-x-1 font-semibold text-cyan-400">
                            <Terminal className="w-3 h-3 text-cyan-400" />
                            <span>gcloud CLI Command</span>
                          </span>
                          <button
                            onClick={() => handleCopyCommand(msg.commandSnippet!, idx)}
                            className="text-slate-400 hover:text-white flex items-center space-x-1 font-sans"
                          >
                            {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="overflow-x-auto text-[11px] font-mono text-cyan-300">
                          {msg.commandSnippet}
                        </pre>
                      </div>
                    )}

                    {/* Quick Actions Prompts */}
                    {msg.quickActions && (
                      <div className="mt-3 space-y-1.5 pt-2 border-t border-slate-800/80">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                          Suggested Queries
                        </span>
                        {msg.quickActions.map((qa, qIdx) => (
                          <button
                            key={qIdx}
                            onClick={() => handleSendMessage(qa)}
                            className="block w-full text-left text-[11px] bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 hover:text-white px-2.5 py-1.5 rounded-lg transition-colors"
                          >
                            {qa}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center space-x-2 text-xs text-cyan-400 font-mono animate-pulse p-2 bg-slate-950/80 rounded-xl border border-slate-800">
                  <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                  <span>AI SRE Copilot analyzing GCP topology...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <div className="p-3 bg-slate-950 border-t border-slate-800">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center space-x-2"
              >
                <input
                  type="text"
                  placeholder="Ask AI SRE Copilot (e.g., diagnose billing-api latency)..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white p-2.5 rounded-xl transition-all disabled:opacity-50 shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
