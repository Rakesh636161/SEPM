import { useState } from 'react';
import {
  BookOpen,
  GitBranch,
  Layers,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

interface KnowledgeNode {
  id: string;
  label: string;
  source: string;
  summary: string;
  sampleQuestion: string;
  x: number;
  y: number;
  icon: typeof BookOpen;
}

const KNOWLEDGE_NODES: KnowledgeNode[] = [
  {
    id: 'process',
    label: 'Process Models',
    source: 'Pressman Ch. 1–2',
    summary: 'Generic process framework, Waterfall, Incremental, Spiral, and Unified Process models.',
    sampleQuestion: 'What are the different software process models?',
    x: 50,
    y: 16,
    icon: Layers,
  },
  {
    id: 'requirements',
    label: 'Requirements',
    source: 'Pressman Ch. 5–7',
    summary: 'Inception, elicitation, QFD, use cases, scenario-based, class, and behavioral modeling.',
    sampleQuestion: 'Explain the seven tasks of Requirements Engineering.',
    x: 84,
    y: 36,
    icon: BookOpen,
  },
  {
    id: 'agile',
    label: 'Agile & XP',
    source: 'Pressman Ch. 3–4',
    summary: 'Agility principles, flattening the cost-of-change curve, Extreme Programming, and Scrum.',
    sampleQuestion: 'How does Extreme Programming handle cost of change?',
    x: 80,
    y: 74,
    icon: GitBranch,
  },
  {
    id: 'estimation',
    label: 'PM & Estimation',
    source: 'Hughes Ch. 1–2 · Pressman Ch. 26',
    summary: 'SPM activities, business case, NPV, ROI, decomposition techniques, and COCOMO models.',
    sampleQuestion: 'What is project management?',
    x: 20,
    y: 74,
    icon: BarChart3,
  },
  {
    id: 'quality',
    label: 'Risk & Quality',
    source: 'Pressman Ch. 17–18, 28 · Hughes Ch. 13',
    summary: 'Reactive vs. proactive risk management, software testing strategies, ISO 9126, and Six Sigma.',
    sampleQuestion: 'Explain risk management.',
    x: 16,
    y: 36,
    icon: ShieldCheck,
  },
];

interface KnowledgeVisualizationProps {
  onSelectQuestion: (question: string) => void;
}

export function KnowledgeVisualization({ onSelectQuestion }: KnowledgeVisualizationProps) {
  const [activeId, setActiveId] = useState<string>('process');
  const activeNode = KNOWLEDGE_NODES.find(n => n.id === activeId) || KNOWLEDGE_NODES[0];

  return (
    <div className="relative rounded-2xl border border-slate-200/80 dark:border-blue-500/20 bg-white/80 dark:bg-[#0B142B]/85 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-blue-950/5 dark:shadow-blue-950/50 overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gradient-to-br from-blue-500/20 to-violet-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gradient-to-tr from-violet-600/15 to-blue-400/15 blur-3xl"
      />

      {/* Interactive Node Graph Canvas */}
      <div className="relative h-[300px] sm:h-[340px] w-full">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="sepmEdgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Outer ring connections */}
          {KNOWLEDGE_NODES.map((node, idx) => {
            const next = KNOWLEDGE_NODES[(idx + 1) % KNOWLEDGE_NODES.length];
            return (
              <line
                key={`ring-${node.id}`}
                x1={node.x}
                y1={node.y}
                x2={next.x}
                y2={next.y}
                stroke="currentColor"
                className="text-slate-300 dark:text-slate-700/70"
                strokeWidth="0.35"
              />
            );
          })}

          {/* Hub-to-node spokes */}
          {KNOWLEDGE_NODES.map(node => {
            const isSelected = node.id === activeId;
            return (
              <line
                key={`spoke-${node.id}`}
                x1={50}
                y1={48}
                x2={node.x}
                y2={node.y}
                stroke={isSelected ? 'url(#sepmEdgeGrad)' : 'currentColor'}
                className={
                  isSelected
                    ? 'animate-dash-flow'
                    : 'text-slate-300/80 dark:text-slate-700/60'
                }
                strokeWidth={isSelected ? '0.85' : '0.4'}
              />
            );
          })}
        </svg>

        {/* Central SEPM Knowledge Hub */}
        <div
          style={{ left: '50%', top: '48%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
        >
          <div className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 p-[2px] shadow-lg shadow-blue-600/25">
            <div
              aria-hidden="true"
              className="animate-pulse-ring absolute -inset-3 rounded-full border border-blue-400/35 dark:border-violet-400/35"
            />
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white dark:bg-[#081024] text-center px-2">
              <CheckCircle2 size={18} className="text-blue-600 dark:text-blue-400 mb-1" />
              <span className="font-display text-[11px] sm:text-xs font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                SEPM Core
              </span>
            </div>
          </div>
        </div>

        {/* Interconnected Knowledge Nodes */}
        {KNOWLEDGE_NODES.map((node, index) => {
          const Icon = node.icon;
          const isSelected = node.id === activeId;
          const floatClass = index % 2 === 0 ? 'animate-float-slow' : 'animate-float-delayed';
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveId(node.id)}
              onMouseEnter={() => setActiveId(node.id)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded-xl transition-transform duration-200 ${
                isSelected ? 'scale-105' : 'hover:scale-105'
              }`}
              aria-label={`Inspect ${node.label} knowledge domain`}
            >
              <div
                className={`${floatClass} flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-200 backdrop-blur-md ${
                  isSelected
                    ? 'border-blue-500/70 bg-gradient-to-r from-blue-600/15 to-violet-600/15 dark:from-blue-500/25 dark:to-violet-500/25 text-slate-900 dark:text-white shadow-md shadow-blue-500/15'
                    : 'border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-[#101C38]/90 text-slate-700 dark:text-slate-200 hover:border-blue-400/60'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isSelected
                      ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  <Icon size={14} />
                </span>
                <span className="text-xs font-semibold whitespace-nowrap">{node.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Knowledge Node Preview Strip */}
      <div className="relative z-20 mt-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070E20]/85 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-600 dark:text-blue-400">{activeNode.label}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeNode.source}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {activeNode.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectQuestion(activeNode.sampleQuestion)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-50 dark:bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors whitespace-nowrap"
        >
          <span>Ask topic</span>
          <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
}
