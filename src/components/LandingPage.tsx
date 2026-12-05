import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  History,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { KnowledgeVisualization } from './KnowledgeVisualization';
import { SyllabusModule, TextbookCoverage } from '../types';

interface LandingPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onStartChatting: (moduleFilter?: number) => void;
  onStartWithQuestion: (question: string) => void;
  modules: SyllabusModule[];
  textbooks: TextbookCoverage[];
}

const FEATURES = [
  {
    number: '01',
    title: 'Textbook-Based Answers',
    description:
      'Every definition, process stage, and formula is grounded directly in Roger S. Pressman (7th Ed.) and Hughes, Cotterell & Mall (6th Ed.) with verified chapter and page citations.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Instant Academic Assistance',
    description:
      'Structured academic formatting tailored to your question—definitions, numbered steps, comparison tables, estimation formulas, and textbook process flowcharts.',
    icon: Sparkles,
  },
  {
    number: '03',
    title: 'SEPM Concept Search',
    description:
      'Hybrid full-text and semantic retrieval across 1,700+ indexed textbook passages understands phrasing variations such as SDLC, Classic Life Cycle, and Process Models.',
    icon: Search,
  },
  {
    number: '04',
    title: 'Smart Conversation History',
    description:
      'Save multi-turn study threads automatically, ask context-aware follow-up questions, reopen earlier discussions anytime, and manage or clear sessions cleanly.',
    icon: History,
  },
];

export function LandingPage({
  isDark,
  onToggleTheme,
  onStartChatting,
  onStartWithQuestion,
  modules,
  textbooks,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pressmanCov = textbooks.find(t => t.id === 'pressman-7e');

  return (
    <div id="home" className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060B18] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Ambient Radial Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[560px] overflow-hidden opacity-75 dark:opacity-100"
      >
        <div className="absolute -top-44 left-1/4 h-[420px] w-[520px] rounded-full bg-blue-500/10 dark:bg-blue-600/15 blur-3xl" />
        <div className="absolute -top-32 right-1/5 h-[380px] w-[480px] rounded-full bg-violet-500/10 dark:bg-violet-600/15 blur-3xl" />
      </div>

      {/* Top Navigation Bar (3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#060B18]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 py-3.5">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#home"
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            SEPM <span className="bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 bg-clip-text text-transparent">Intelligence</span>
          </a>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#home" className="hover:text-blue-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <button
              type="button"
              onClick={() => onStartChatting(0)}
              className="hover:text-blue-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Chat
            </button>
            <a href="#features" className="hover:text-blue-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#about" className="hover:text-blue-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E172E] text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500/50 transition-colors cursor-pointer"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              onClick={() => onStartChatting(0)}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Chatting</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E172E] text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081024] px-4 py-4 space-y-2">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              Home
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartChatting(0);
              }}
              className="w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              AI Chat
            </button>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartChatting(0);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <span>Start Chatting</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                Software Engineering &amp; Project Management
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] text-balance">
                SEPM INTELLIGENCE
              </h1>

              <p className="text-lg sm:text-xl font-medium text-slate-700 dark:text-slate-200 leading-relaxed max-w-xl">
                Your Smart Academic Companion for Software Engineering and Project Management.
              </p>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Ask conceptual, exam-oriented, or comparative questions and receive accurate answers grounded directly in Roger S. Pressman&apos;s 7th Edition and Hughes, Cotterell &amp; Mall&apos;s 6th Edition textbooks—complete with verified chapter and page references.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onStartChatting(0)}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-violet-500 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Start Chatting</span>
                  <ArrowRight size={18} />
                </button>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white/70 dark:bg-[#0D162E]/70 px-5 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-white transition-colors"
                >
                  <span>Explore Features</span>
                </a>
              </div>

              {/* Clean unboxed metadata strip */}
              <div className="pt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                  <CheckCircle2 size={15} className="text-blue-600 dark:text-blue-400" />
                  {pressmanCov?.totalChunks ? `${pressmanCov.totalChunks.toLocaleString()} indexed textbook passages` : 'Full Pressman 7th Ed. Index'}
                </span>
                <span aria-hidden="true">·</span>
                <span>5 SEPM Syllabus Modules</span>
                <span aria-hidden="true">·</span>
                <span>2 Canonical Textbooks</span>
              </div>
            </div>

            {/* Hero Knowledge Visualization */}
            <div className="lg:col-span-6">
              <KnowledgeVisualization onSelectQuestion={onStartWithQuestion} />
            </div>
          </div>
        </section>

        {/* Four Feature Cards Section */}
        <section id="features" className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#081024]/70 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built for Academic Precision
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Designed around strict textbook retrieval rather than generic speculation, giving students clear, verifiable SEPM explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map(feat => {
                const Icon = feat.icon;
                return (
                  <article
                    key={feat.number}
                    className="group relative rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D162D]/90 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/40 dark:hover:border-blue-400/40 hover:shadow-lg hover:shadow-blue-950/10"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 dark:from-blue-500/20 dark:to-violet-500/20 text-blue-600 dark:text-blue-400 group-hover:from-blue-600 group-hover:to-violet-600 group-hover:text-white transition-colors">
                        <Icon size={20} />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                        {feat.number}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* About & Syllabus Coverage Section */}
        <section id="about" className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Grounded in Prescribed SEPM Textbooks
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                  SEPM Intelligence pairs full-text FTS5 and semantic retrieval over Roger S. Pressman&apos;s complete 930-page 7th Edition textbook with curated academic coverage of Bob Hughes, Mike Cotterell, and Rajib Mall&apos;s 6th Edition of Software Project Management.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D162D]/80 p-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Software Engineering: A Practitioner&apos;s Approach (7th Ed.)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Roger S. Pressman · {pressmanCov ? `${pressmanCov.pagesIndexed}/${pressmanCov.totalPdfPages} pages indexed` : 'Full textbook indexed'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D162D]/80 p-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Software Project Management (6th Ed.)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Bob Hughes, Mike Cotterell &amp; Rajib Mall · Project Evaluation, Cost-Benefit &amp; Quality
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {modules.map(mod => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onStartChatting(mod.id)}
                    className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D162D]/80 p-5 hover:border-blue-500/50 dark:hover:border-blue-400/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <Layers size={14} />
                        <span>Module {mod.id}</span>
                      </span>
                      <ArrowRight
                        size={15}
                        className="text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1.5">
                      {mod.title.replace(/^Module \d+:\s*/, '')}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-2.5">
                      {mod.description}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-500 truncate">
                      {mod.chapters}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Professional Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#050914] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
              SEPM Intelligence
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Academic AI companion grounded in Pressman (7th Ed.) and Hughes, Cotterell &amp; Mall (6th Ed.).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#home" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Home
            </a>
            <button
              type="button"
              onClick={() => onStartChatting(0)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              AI Chat
            </button>
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              About
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:border-blue-500/40 transition-colors cursor-pointer"
            >
              {isDark ? <Sun size={13} /> : <Moon size={13} />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
