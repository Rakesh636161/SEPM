import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eraser,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  ConversationDetail,
  ConversationSummary,
  SyllabusModule,
} from '../types';
import { MermaidDiagram } from './MermaidDiagram';

export const SUGGESTED_SEPM_QUESTIONS = [
  {
    question: 'What is Software Engineering?',
    category: 'Foundations',
  },
  {
    question: 'Explain the Software Development Life Cycle.',
    category: 'Process Framework',
  },
  {
    question: 'What is project management?',
    category: 'SPM Basics',
  },
  {
    question: 'Explain risk management.',
    category: 'Risk Analysis',
  },
  {
    question: 'What are the different software process models?',
    category: 'Process Models',
  },
  {
    question: 'Explain software testing.',
    category: 'Verification & QA',
  },
];

interface ChatWorkspaceProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onGoHome: () => void;
  initialModuleFilter?: number;
  initialQuestion?: string | null;
  onConsumeInitialQuestion?: () => void;
  modules: SyllabusModule[];
}

function createClientConvId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `conv-${crypto.randomUUID().slice(0, 12)}`;
  }
  return `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatWorkspace({
  isDark,
  onToggleTheme,
  onGoHome,
  initialModuleFilter = 0,
  initialQuestion = null,
  onConsumeInitialQuestion,
  modules,
}: ChatWorkspaceProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>(() => createClientConvId());
  const [activeTitle, setActiveTitle] = useState<string>('New SEPM Discussion');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [moduleFilter, setModuleFilter] = useState<number>(initialModuleFilter);
  const [answerFormat, setAnswerFormat] = useState<string>('academic');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [regeneratingMsgId, setRegeneratingMsgId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ message: string; retryText?: string; retryMessageId?: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const initialQuestionSentRef = useRef<string | null>(null);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  // Load saved conversation summaries on mount
  useEffect(() => {
    fetch('/api/conversations')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('Failed to load conversations'))))
      .then(data => {
        if (Array.isArray(data.conversations)) {
          setConversations(data.conversations);
        }
      })
      .catch(err => {
        console.error('Failed to fetch conversation list:', err);
      });
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle initial question passed from KnowledgeVisualization
  useEffect(() => {
    if (initialQuestion && initialQuestion !== initialQuestionSentRef.current) {
      initialQuestionSentRef.current = initialQuestion;
      const newId = createClientConvId();
      setActiveConvId(newId);
      setActiveTitle(initialQuestion);
      setMessages([]);
      onConsumeInitialQuestion?.();
      void submitQuestion(initialQuestion, newId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  async function submitQuestion(rawText: string, overrideConvId?: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading || regeneratingMsgId) return;

    const targetConvId = overrideConvId || activeConvId;
    setErrorState(null);

    // Optimistically show user message immediately
    const tempUserId = `temp-u-${Date.now()}`;
    const optimisticUser: ChatMessage = {
      id: tempUserId,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, optimisticUser]);
    if (!overrideConvId) {
      setInput('');
    }
    setIsLoading(true);

    try {
      const response = await fetch(`/api/conversations/${encodeURIComponent(targetConvId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          moduleFilter,
          answerFormat,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }

      if (data.conversation) {
        const conv = data.conversation as ConversationDetail;
        setActiveConvId(conv.id);
        setActiveTitle(conv.title);
        setMessages(conv.messages);
      }
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      }
    } catch (err: any) {
      // Remove optimistic message so Retry re-sends cleanly without duplicates
      setMessages(prev => prev.filter(m => m.id !== tempUserId));
      setInput(trimmed);
      setErrorState({
        message: err?.message || 'Unable to reach SEPM Intelligence server. Please try again.',
        retryText: trimmed,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRegenerate(assistantMessageId: string) {
    if (isLoading || regeneratingMsgId) return;
    setErrorState(null);
    setRegeneratingMsgId(assistantMessageId);

    try {
      const response = await fetch(`/api/conversations/${encodeURIComponent(activeConvId)}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId: assistantMessageId,
          moduleFilter,
          answerFormat,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || `Regenerate failed (${response.status})`);
      }

      if (data.conversation) {
        setMessages(data.conversation.messages);
      }
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      }
    } catch (err: any) {
      setErrorState({
        message: err?.message || 'Failed to regenerate answer. Please try again.',
        retryMessageId: assistantMessageId,
      });
    } finally {
      setRegeneratingMsgId(null);
    }
  }

  async function handleSelectConversation(convId: string) {
    if (isLoading || regeneratingMsgId) return;
    setErrorState(null);
    setConfirmDeleteId(null);
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(convId)}`);
      if (!res.ok) throw new Error('Failed to load conversation');
      const data = await res.json();
      if (data.conversation) {
        setActiveConvId(data.conversation.id);
        setActiveTitle(data.conversation.title || 'SEPM Discussion');
        setMessages(Array.isArray(data.conversation.messages) ? data.conversation.messages : []);
        setSidebarOpen(false);
      }
    } catch (err: any) {
      setErrorState({ message: err?.message || 'Could not reopen conversation.' });
    }
  }

  function handleNewChat() {
    if (isLoading || regeneratingMsgId) return;
    setActiveConvId(createClientConvId());
    setActiveTitle('New SEPM Discussion');
    setMessages([]);
    setInput('');
    setErrorState(null);
    setConfirmDeleteId(null);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  async function handleClearConversation() {
    if (isLoading || regeneratingMsgId) return;
    setErrorState(null);
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(activeConvId)}/clear`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setMessages([]);
        setActiveTitle('New SEPM Discussion');
        if (Array.isArray(data.conversations)) {
          setConversations(data.conversations);
        }
      }
    } catch (err: any) {
      setErrorState({ message: err?.message || 'Failed to clear conversation.' });
    }
  }

  async function handleDeleteConversation(convId: string) {
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(convId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete conversation');
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      } else {
        setConversations(prev => prev.filter(c => c.id !== convId));
      }
      if (convId === activeConvId) {
        handleNewChat();
      }
      setConfirmDeleteId(null);
    } catch (err: any) {
      setErrorState({ message: err?.message || 'Could not delete conversation.' });
    }
  }

  async function handleCopyAnswer(msgId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => {
        setCopiedId(prev => (prev === msgId ? null : prev));
      }, 2000);
    } catch {
      // Fallback copy method if clipboard API is restricted
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedId(msgId);
      setTimeout(() => {
        setCopiedId(prev => (prev === msgId ? null : prev));
      }, 2000);
    }
  }

  function toggleSources(msgId: string) {
    setExpandedSources(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  }

  const filteredConversations = conversations.filter(c => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || c.lastMessagePreview.toLowerCase().includes(q);
  });

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#060B18] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar: Previous Conversations */}
      <aside
        aria-label="Conversation history sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 sm:w-80 flex-col border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#081023] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800/80 px-4 py-3.5">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap cursor-pointer"
          >
            SEPM <span className="bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 bg-clip-text text-transparent">Intelligence</span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close conversation sidebar"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* New Chat + Search */}
        <div className="p-3.5 space-y-2.5 border-b border-slate-200/80 dark:border-slate-800/70">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>

          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search conversations..."
              aria-label="Search conversation history"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1730] pl-9 pr-3 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5" data-testid="conversation-list">
          {filteredConversations.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {conversations.length === 0
                ? 'Your saved SEPM discussions will appear here.'
                : 'No matching conversations found.'}
            </div>
          ) : (
            filteredConversations.map(conv => {
              const isActive = conv.id === activeConvId;
              const isConfirming = confirmDeleteId === conv.id;
              return (
                <div
                  key={conv.id}
                  className={`group rounded-xl border transition-colors ${
                    isActive
                      ? 'border-blue-500/40 bg-blue-50/80 dark:bg-blue-500/12'
                      : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-2 p-2.5">
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <MessageSquare
                          size={14}
                          className={`shrink-0 ${
                            isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {conv.title}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                        {conv.messageCount} messages · {new Date(conv.updatedAt).toLocaleDateString()}
                      </p>
                    </button>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(conv.id)}
                        aria-label={`Delete conversation ${conv.title}`}
                        className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteConversation(conv.id)}
                          aria-label={`Confirm delete ${conv.title}`}
                          className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label="Cancel delete"
                          className="rounded-md bg-slate-200 dark:bg-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800/80 p-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 transition-colors cursor-pointer"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </aside>

      {/* Main Conversation Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Chat Header */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/90 bg-white/85 dark:bg-[#081023]/90 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open conversation history"
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              <Menu size={18} />
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {activeTitle}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Pressman 7th Ed. &amp; Hughes, Cotterell &amp; Mall 6th Ed.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Syllabus Module Filter */}
            <select
              value={moduleFilter}
              onChange={e => setModuleFilter(Number(e.target.value))}
              aria-label="Filter by SEPM syllabus module"
              className="hidden sm:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1730] px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value={0}>All Modules</option>
              {modules.map(m => (
                <option key={m.id} value={m.id}>
                  Module {m.id}
                </option>
              ))}
            </select>

            {/* Answer Presentation Format */}
            <select
              value={answerFormat}
              onChange={e => setAnswerFormat(e.target.value)}
              aria-label="Select answer detail level"
              className="hidden md:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1730] px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="academic">Academic Detailed</option>
              <option value="concise">Concise Exam Notes</option>
            </select>

            <button
              type="button"
              onClick={handleClearConversation}
              disabled={messages.length === 0 || isLoading}
              aria-label="Clear conversation"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eraser size={14} />
              <span className="hidden sm:inline">Clear</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1730] text-slate-700 dark:text-slate-200 hover:border-blue-500/40 transition-colors cursor-pointer"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {/* Scrollable Thread or Welcome Screen */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
          <div className="mx-auto max-w-4xl space-y-6">
            {messages.length === 0 ? (
              <div className="py-6 sm:py-10 space-y-8">
                {/* Welcome Message */}
                <div className="rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B142B]/85 p-6 sm:p-8 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20">
                      <BookOpen size={20} />
                    </div>
                    <div className="space-y-2">
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        Welcome to SEPM Intelligence
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        Ask any question on Software Engineering and Project Management. Responses are extracted directly from the prescribed textbooks—preserving technical terminology, definitions, comparison tables, formulas, and process diagrams.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Suggested Question Cards */}
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Suggested SEPM Questions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {SUGGESTED_SEPM_QUESTIONS.map(item => (
                      <button
                        key={item.question}
                        type="button"
                        onClick={() => void submitQuestion(item.question)}
                        disabled={isLoading}
                        className="group text-left rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D162D]/90 p-4 hover:border-blue-500/50 dark:hover:border-blue-400/50 hover:-translate-y-0.5 transition-all duration-150 cursor-pointer disabled:opacity-50"
                      >
                        <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-1.5">
                          {item.category}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                          {item.question}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5" data-testid="message-thread">
                {messages.map(msg => {
                  if (msg.sender === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-white shadow-sm">
                          <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">
                            {msg.text}
                          </p>
                          <p className="mt-1.5 text-[10px] text-blue-100/80 text-right tabular-nums">
                            {msg.timestamp}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  const isRegeneratingThis = regeneratingMsgId === msg.id;
                  const sources = Array.isArray(msg.sources) ? msg.sources : [];
                  const sourcesExpanded = Boolean(expandedSources[msg.id]);

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <article className="w-full max-w-[95%] sm:max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B142B]/90 p-5 sm:p-6 shadow-sm space-y-4">
                        {/* Markdown Academic Content */}
                        {isRegeneratingThis ? (
                          <div className="flex items-center gap-3 py-3 text-sm text-slate-500 dark:text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className="typing-dot h-2 w-2 rounded-full bg-blue-500" />
                              <span className="typing-dot-2 h-2 w-2 rounded-full bg-indigo-500" />
                              <span className="typing-dot-3 h-2 w-2 rounded-full bg-violet-500" />
                            </div>
                            <span>Regenerating grounded SEPM answer...</span>
                          </div>
                        ) : (
                          <div className="sepm-markdown text-sm sm:text-[15px] text-slate-800 dark:text-slate-200">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                code({ className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || '');
                                  const lang = match ? match[1] : '';
                                  const rawCode = String(children).replace(/\n$/, '');
                                  if (lang === 'mermaid') {
                                    return <MermaidDiagram chart={rawCode} isDark={isDark} />;
                                  }
                                  return (
                                    <code
                                      className={`${className || ''} bg-slate-100 dark:bg-slate-800/90 text-blue-700 dark:text-blue-300`}
                                      {...props}
                                    >
                                      {children}
                                    </code>
                                  );
                                },
                                pre({ children }) {
                                  return (
                                    <pre className="bg-slate-100 dark:bg-[#060C1C] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                                      {children}
                                    </pre>
                                  );
                                },
                                table({ children }) {
                                  return (
                                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 my-3">
                                      <table className="bg-white dark:bg-[#081024]">{children}</table>
                                    </div>
                                  );
                                },
                                th({ children }) {
                                  return (
                                    <th className="bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white">
                                      {children}
                                    </th>
                                  );
                                },
                              }}
                            >
                              {msg.text}
                            </ReactMarkdown>
                          </div>
                        )}

                        {/* Verified Textbook Citations Drawer */}
                        {sources.length > 0 && !isRegeneratingThis && (
                          <div className="border-t border-slate-200/80 dark:border-slate-800/80 pt-3">
                            <button
                              type="button"
                              onClick={() => toggleSources(msg.id)}
                              aria-expanded={sourcesExpanded}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                            >
                              <BookOpen size={13} />
                              <span>Textbook References ({sources.length})</span>
                              {sourcesExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>

                            {sourcesExpanded && (
                              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {sources.map(src => (
                                  <div
                                    key={src.id}
                                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070E20] p-3 text-xs space-y-1"
                                  >
                                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                                      {src.textbook} ({src.edition})
                                    </p>
                                    <p className="text-slate-600 dark:text-slate-300">
                                      {src.chapter ? `Chapter ${src.chapter}` : 'Chapter'}
                                      {src.section ? ` · Section ${src.section}` : ''}
                                      {src.sectionTitle ? ` — ${src.sectionTitle}` : ''}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                      {src.printPage ? `Print p. ${src.printPage}` : 'Print p. N/A'} · {src.pdfPage ? `PDF p. ${src.pdfPage}` : 'PDF p. N/A'}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Response Action Bar (Copy, Regenerate, Timestamp) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-slate-800/70 pt-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopyAnswer(msg.id, msg.text)}
                              aria-label="Copy answer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-white transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check size={13} className="text-emerald-500" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleRegenerate(msg.id)}
                              disabled={isLoading || Boolean(regeneratingMsgId)}
                              aria-label="Regenerate answer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                            >
                              <RefreshCw size={13} className={isRegeneratingThis ? 'animate-spin' : ''} />
                              <span>Regenerate</span>
                            </button>
                          </div>

                          <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                            {msg.timestamp}
                          </span>
                        </div>
                      </article>
                    </div>
                  );
                })}

                {/* Typing Indicator while generating */}
                {isLoading && (
                  <div className="flex justify-start" role="status" aria-live="polite">
                    <div className="rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B142B]/90 px-5 py-4 flex items-center gap-3 shadow-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="typing-dot h-2 w-2 rounded-full bg-blue-500" />
                        <span className="typing-dot-2 h-2 w-2 rounded-full bg-indigo-500" />
                        <span className="typing-dot-3 h-2 w-2 rounded-full bg-violet-500" />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                        Retrieving SEPM textbook knowledge...
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}

            {/* API Error Banner with Retry */}
            {errorState && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 text-rose-800 dark:text-rose-200">
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <p className="text-xs sm:text-sm font-medium">{errorState.message}</p>
                </div>

                {(errorState.retryText || errorState.retryMessageId) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (errorState.retryText) {
                        void submitQuestion(errorState.retryText);
                      } else if (errorState.retryMessageId) {
                        void handleRegenerate(errorState.retryMessageId);
                      }
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={13} />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Bottom Question Input Composer */}
        <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#081023]/95 backdrop-blur-md px-4 sm:px-6 lg:px-10 py-3.5">
          <form
            onSubmit={e => {
              e.preventDefault();
              void submitQuestion(input);
            }}
            className="mx-auto max-w-4xl flex items-end gap-2.5"
          >
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void submitQuestion(input);
                  }
                }}
                placeholder="Ask any SEPM question..."
                aria-label="Ask a SEPM question"
                disabled={isLoading}
                className="w-full resize-none rounded-xl border border-slate-300 dark:border-slate-700/90 bg-slate-50 dark:bg-[#0D1730] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 max-h-36 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={!input.trim() || isLoading || Boolean(regeneratingMsgId)}
              aria-label="Send question"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
            >
              <span>Send</span>
              <Send size={15} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
