import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { ChatWorkspace } from './components/ChatWorkspace';
import { SyllabusModule, TextbookCoverage } from './types';

function readInitialView(): 'home' | 'chat' {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || window.location.hash === '#chat') {
    return 'chat';
  }
  return 'home';
}

function readInitialTheme(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem('sepm_theme');
  if (saved === 'light') return false;
  if (saved === 'dark') return true;
  return true;
}

export default function App() {
  const [view, setView] = useState<'home' | 'chat'>(readInitialView);
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [moduleFilter, setModuleFilter] = useState<number>(0);
  const [initialQuestion, setInitialQuestion] = useState<string | null>(null);
  const [modules, setModules] = useState<SyllabusModule[]>([]);
  const [textbooks, setTextbooks] = useState<TextbookCoverage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      document.body.className =
        'bg-[#060B18] text-slate-100 antialiased selection:bg-blue-500/30 selection:text-blue-200';
      window.localStorage.setItem('sepm_theme', 'dark');
    } else {
      root.classList.remove('dark');
      document.body.className =
        'bg-slate-50 text-slate-900 antialiased selection:bg-blue-500/20 selection:text-blue-900';
      window.localStorage.setItem('sepm_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    fetch('/api/modules')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && Array.isArray(data.modules)) {
          setModules(data.modules);
        }
      })
      .catch(err => console.error('Failed to load modules:', err));

    fetch('/api/textbooks/coverage')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && Array.isArray(data.textbooks)) {
          setTextbooks(data.textbooks);
        }
      })
      .catch(err => console.error('Failed to load textbook coverage:', err));
  }, []);

  function handleStartChatting(selectedModule: number = 0) {
    setModuleFilter(selectedModule);
    setView('chat');
  }

  function handleStartWithQuestion(question: string) {
    setModuleFilter(0);
    setInitialQuestion(question);
    setView('chat');
  }

  if (view === 'chat') {
    return (
      <ChatWorkspace
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
        onGoHome={() => setView('home')}
        initialModuleFilter={moduleFilter}
        initialQuestion={initialQuestion}
        onConsumeInitialQuestion={() => setInitialQuestion(null)}
        modules={modules}
      />
    );
  }

  return (
    <LandingPage
      isDark={isDark}
      onToggleTheme={() => setIsDark(prev => !prev)}
      onStartChatting={handleStartChatting}
      onStartWithQuestion={handleStartWithQuestion}
      modules={modules}
      textbooks={textbooks}
    />
  );
}
