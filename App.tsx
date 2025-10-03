import React, { useState, useEffect, useCallback, useRef } from 'react';

// Firebase
import {
  auth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from './services/firebase';
import type { User } from 'firebase/auth';


// Services and types
import {
  analyzeIntent,
  suggestTones,
  generateMessage,
  summarizeText,
  analyzeTextQuality,
  refineMessage,
} from './services/geminiService';
import { Intent, MessageLength, AnalysisReport, RefinementSettings, HistoryItem } from './types';

// Icons
import SparkleIcon from './components/icons/SparkleIcon';
import ClipboardIcon from './components/icons/ClipboardIcon';
import HistoryIcon from './components/icons/HistoryIcon';
import PencilSquareIcon from './components/icons/PencilSquareIcon';
import ShieldCheckIcon from './components/icons/ShieldCheckIcon';
import LightBulbIcon from './components/icons/LightBulbIcon';
import ClockIcon from './components/icons/ClockIcon';
import PlusIcon from './components/icons/PlusIcon';
import ShareIcon from './components/icons/ShareIcon';

// Components
import Slider from './components/Slider';
import HistoryDashboard from './components/HistoryDashboard';

// --- Sub-components for better organization ---

const LandingPage: React.FC<{ onLogin: () => void }> = ({ onLogin }) => (
  <div className="bg-white text-slate-800">
    <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm z-10 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
        <div className="flex items-center space-x-2">
          <PencilSquareIcon className="w-8 h-8 text-blue-600" />
          <h1 className="text-2xl font-bold font-display text-slate-800">EscribaAI</h1>
        </div>
        <button
          onClick={onLogin}
          className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
        >
          Entrar / Registrar
        </button>
      </div>
    </header>

    <main>
      <section className="pt-32 pb-20 text-center bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display text-slate-900 leading-tight">
            Comunicação Inteligente, Resultados Brilhantes.
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            O EscribaAI é seu assistente pessoal de escrita. Transforme ideias em mensagens claras e impactantes para qualquer situação, tom ou canal.
          </p>
          <button
            onClick={onLogin}
            className="mt-10 px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-transform hover:scale-105"
          >
            Comece a Escrever com IA
          </button>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-display text-center mb-12">Por que escolher o EscribaAI?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="flex justify-center items-center h-16 w-16 bg-blue-100 text-blue-600 rounded-full mx-auto mb-4">
                <ShieldCheckIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Comunicação Segura e Precisa</h3>
              <p className="text-slate-600">Gere textos que transmitem sua mensagem com clareza, evitando ambiguidades e fortalecendo suas relações profissionais.</p>
            </div>
            <div className="p-6">
              <div className="flex justify-center items-center h-16 w-16 bg-green-100 text-green-600 rounded-full mx-auto mb-4">
                <ClockIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Economia de Tempo e Energia</h3>
              <p className="text-slate-600">Deixe a IA fazer o trabalho pesado. Concentre-se no que importa enquanto nós cuidamos da redação perfeita.</p>
            </div>
            <div className="p-6">
              <div className="flex justify-center items-center h-16 w-16 bg-purple-100 text-purple-600 rounded-full mx-auto mb-4">
                <LightBulbIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Resultados Criativos e Adaptáveis</h3>
              <p className="text-slate-600">Explore diferentes tons e estilos. Do e-mail formal ao post de rede social, encontre sempre a voz certa.</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer className="bg-slate-100 border-t border-slate-200 text-center py-6">
      <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} EscribaAI. Todos os direitos reservados.</p>
    </footer>
  </div>
);

const AppShell: React.FC<{ user: User | null; onLogout: () => void }> = ({ user, onLogout }) => {
  type View = 'editor' | 'history';
  type LoadingState = 'idle' | 'analyzing' | 'suggesting' | 'generating' | 'refining' | 'analyzing-quality';

  const [view, setView] = useState<View>('editor');
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  
  const [userInput, setUserInput] = useState<string>('');
  const [intent, setIntent] = useState<Intent | null>(null);

  const [suggestedTones, setSuggestedTones] = useState<string[]>([]);
  const [selectedTone, setSelectedTone] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>(['E-mail', 'WhatsApp', 'Slack', 'Relatório Formal', 'Apresentação'][0]);
  const [selectedLength, setSelectedLength] = useState<MessageLength>('Médio');
  
  const [generatedMessage, setGeneratedMessage] = useState<string>('');
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
  const [copied, setCopied] = useState(false);

  const [refinementSettings, setRefinementSettings] = useState<RefinementSettings>({
    formality: 0,
    conciseness: 0,
    emojiLevel: 0,
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('escribaai-history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from local storage:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('escribaai-history', JSON.stringify(history));
    } catch (error) {
      console.error("Failed to save history to local storage:", error);
    }
  }, [history]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAnalyzeIntent = useCallback(async () => {
    if (!userInput.trim()) return;
    setLoadingState('analyzing');
    setIntent(null);
    setSuggestedTones([]);
    setGeneratedMessage('');
    setAnalysisReport(null);
    try {
      const analyzedIntent = await analyzeIntent(userInput);
      setIntent(analyzedIntent);
      setLoadingState('suggesting');
      const tones = await suggestTones(analyzedIntent.objective);
      setSuggestedTones(tones);
      if (tones.length > 0) setSelectedTone(tones[0]);
    } catch (error) {
      console.error("Error during intent analysis:", error);
    } finally {
      setLoadingState('idle');
    }
  }, [userInput]);

  const handleGenerateMessage = useCallback(async () => {
    if (!intent || !selectedTone) return;
    setLoadingState('generating');
    setGeneratedMessage('');
    setAnalysisReport(null);
    try {
      const message = await generateMessage(intent, selectedTone, selectedChannel, selectedLength);
      setGeneratedMessage(message);
      setLoadingState('analyzing-quality');
      const report = await analyzeTextQuality(message);
      setAnalysisReport(report);
      const summary = await summarizeText(message);
      const newHistoryItem: HistoryItem = {
        id: `${new Date().getTime()}-${message.length}`,
        timestamp: new Date().toISOString(),
        summary,
        fullText: message,
        intent,
        tone: selectedTone,
        channel: selectedChannel,
        length: selectedLength,
      };
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error("Error during message generation:", error);
    } finally {
      setLoadingState('idle');
    }
  }, [intent, selectedTone, selectedChannel, selectedLength]);

  const handleRefineMessage = useCallback(async () => {
    if (!generatedMessage) return;
    setLoadingState('refining');
    try {
      const refined = await refineMessage(generatedMessage, refinementSettings);
      setGeneratedMessage(refined);
      setLoadingState('analyzing-quality');
      const report = await analyzeTextQuality(refined);
      setAnalysisReport(report);
      setRefinementSettings({ formality: 0, conciseness: 0, emojiLevel: 0 });
    } catch (error) {
      console.error("Error refining message:", error);
    } finally {
      setLoadingState('idle');
    }
  }, [generatedMessage, refinementSettings]);

  const handleCopyToClipboard = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setUserInput(item.intent.context);
    setIntent(item.intent);
    setSelectedTone(item.tone);
    setSelectedChannel(item.channel);
    setSelectedLength(item.length);
    setGeneratedMessage(item.fullText);
    setSuggestedTones([item.tone]);
    setAnalysisReport(null);
    setView('editor');
  };

  const handleClearHistory = () => {
    if (window.confirm("Tem certeza que deseja apagar todo o histórico? Essa ação não pode ser desfeita.")) {
      setHistory([]);
    }
  };

  const handleNewText = () => {
    setUserInput('');
    setIntent(null);
    setSuggestedTones([]);
    setSelectedTone('');
    setGeneratedMessage('');
    setAnalysisReport(null);
    setRefinementSettings({ formality: 0, conciseness: 0, emojiLevel: 0 });
    window.scrollTo(0, 0);
  };
  
  const handleCopyAndNew = () => {
    handleCopyToClipboard(generatedMessage);
    handleNewText();
  };

  const handleShare = async () => {
    const shareData = {
      title: 'EscribaAI',
      text: 'Confira este incrível assistente de escrita com IA!',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        navigator.clipboard.writeText(shareData.url);
        alert('Link copiado para a área de transferência!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const renderEditor = () => (
    <div className="space-y-12">
      <section>
        <h2 className="text-2xl font-bold font-display text-slate-800 mb-4">1. Descreva sua necessidade</h2>
        <textarea value={userInput} onChange={e => setUserInput(e.target.value)} placeholder="Ex: Preciso enviar um e-mail para o time de marketing..." className="w-full h-32 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors" disabled={loadingState.startsWith('analyzing')} />
        <button onClick={handleAnalyzeIntent} disabled={!userInput.trim() || loadingState.startsWith('analyzing')} className="mt-4 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 transition-all flex items-center justify-center w-full sm:w-auto">
          {loadingState.startsWith('analyzing') ? 'Analisando...' : 'Analisar Intenção'}
          {loadingState.startsWith('analyzing') && <SparkleIcon className="w-5 h-5 ml-2 animate-spin" />}
        </button>
      </section>

      {intent && (
        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
          <h2 className="text-2xl font-bold font-display text-slate-800 mb-4">2. Defina o Tom e Formato</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Tom de Voz</label>
                <select value={selectedTone} onChange={e => setSelectedTone(e.target.value)} className="w-full p-2 border border-slate-300 rounded-md">
                  {suggestedTones.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Canal</label>
                <select value={selectedChannel} onChange={e => setSelectedChannel(e.target.value)} className="w-full p-2 border border-slate-300 rounded-md">
                  {['E-mail', 'WhatsApp', 'Slack', 'Relatório Formal', 'Apresentação'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Tamanho</label>
                <select value={selectedLength} onChange={e => setSelectedLength(e.target.value as MessageLength)} className="w-full p-2 border border-slate-300 rounded-md">
                  {(['Curto', 'Médio', 'Longo'] as MessageLength[]).map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
           </div>
           <button onClick={handleGenerateMessage} disabled={loadingState.startsWith('generating')} className="mt-6 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-slate-400 transition-all flex items-center justify-center w-full sm:w-auto">
              {loadingState.startsWith('generating') ? 'Gerando...' : 'Gerar Mensagem'}
              {loadingState.startsWith('generating') && <SparkleIcon className="w-5 h-5 ml-2 animate-spin" />}
           </button>
        </section>
      )}

      {generatedMessage && (
        <section>
          <h2 className="text-2xl font-bold font-display text-slate-800 mb-4">3. Resultado Gerado</h2>
          <div className="relative bg-white p-6 border border-slate-200 rounded-lg shadow-sm">
             <button onClick={() => handleCopyToClipboard(generatedMessage)} className="absolute top-3 right-3 p-2 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors">
                {copied ? <ShieldCheckIcon className="w-5 h-5 text-green-600" /> : <ClipboardIcon className="w-5 h-5 text-slate-500" />}
             </button>
             <p className="text-slate-700 whitespace-pre-wrap">{generatedMessage}</p>
          </div>
          
          {analysisReport && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg flex items-start space-x-3"><LightBulbIcon className="w-5 h-5 text-blue-500 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-blue-800">Sentimento</h4><p className="text-blue-700">{analysisReport.sentiment}</p></div></div>
              <div className="bg-green-50 p-4 rounded-lg flex items-start space-x-3"><ShieldCheckIcon className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-green-800">Clareza da Ação</h4><p className="text-green-700">{analysisReport.clarityOfAction}</p></div></div>
              <div className="bg-yellow-50 p-4 rounded-lg flex items-start space-x-3"><ClockIcon className="w-5 h-5 text-yellow-500 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-yellow-800">Potenciais Ambiguidades</h4><p className="text-yellow-700">{analysisReport.potentialAmbiguities}</p></div></div>
            </div>
          )}

          <div className="mt-8 bg-slate-50 p-6 rounded-lg border border-slate-200">
             <h3 className="text-xl font-bold font-display text-slate-700 mb-4">Ajuste Fino</h3>
             <div className="space-y-4">
                <Slider label="Formalidade" leftLabel="Muito Informal" rightLabel="Muito Formal" value={refinementSettings.formality} onChange={v => setRefinementSettings(s => ({ ...s, formality: v }))} disabled={loadingState === 'refining'} />
                <Slider label="Concistão" leftLabel="Muito Detalhado" rightLabel="Muito Conciso" value={refinementSettings.conciseness} onChange={v => setRefinementSettings(s => ({ ...s, conciseness: v }))} disabled={loadingState === 'refining'} />
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" checked={refinementSettings.emojiLevel > 0} onChange={e => setRefinementSettings(s => ({ ...s, emojiLevel: e.target.checked ? 1 : 0 }))} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" disabled={loadingState === 'refining'} />
                    <span className="text-sm font-medium text-slate-600">Adicionar Emojis</span>
                  </label>
                </div>
             </div>
              <button onClick={handleRefineMessage} disabled={loadingState === 'refining'} className="mt-6 px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-slate-400 transition-all flex items-center justify-center w-full sm:w-auto text-sm">
                  {loadingState === 'refining' ? 'Refinando...' : 'Refinar Mensagem'}
                  {loadingState === 'refining' && <SparkleIcon className="w-4 h-4 ml-2 animate-spin" />}
              </button>
          </div>
          
          <div className="mt-8 border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold font-display text-slate-700 mb-4">Próximas Ações</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={handleNewText} className="flex-1 px-6 py-3 bg-white text-slate-700 font-semibold rounded-lg border border-slate-300 shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center">
                     <PlusIcon className="w-5 h-5 mr-2" /> Novo Texto
                  </button>
                  <button onClick={handleCopyAndNew} className="flex-1 px-6 py-3 bg-blue-50 text-blue-700 font-semibold rounded-lg border border-blue-200 shadow-sm hover:bg-blue-100 transition-all flex items-center justify-center">
                      <ClipboardIcon className="w-5 h-5 mr-2" /> Copiar e Iniciar Novo
                  </button>
              </div>
          </div>
        </section>
      )}
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800">
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
          <div className="flex items-center space-x-2">
            <PencilSquareIcon className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold font-display text-slate-800">EscribaAI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
             <div className="hidden sm:flex items-center space-x-2">
                <button onClick={() => setView('editor')} className={`px-4 py-2 rounded-md font-semibold transition-colors flex items-center space-x-2 ${view === 'editor' ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}>
                  <PencilSquareIcon className="w-5 h-5" /> <span>Editor</span>
                </button>
                <button onClick={() => setView('history')} className={`px-4 py-2 rounded-md font-semibold transition-colors flex items-center space-x-2 ${view === 'history' ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}>
                  <HistoryIcon className="w-5 h-5" /> <span>Histórico ({history.length})</span>
                </button>
                <button onClick={handleShare} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
                  <ShareIcon className="w-6 h-6" />
                </button>
             </div>
            
            <div className="relative" ref={profileMenuRef}>
              <button onClick={() => setProfileMenuOpen(prev => !prev)} className="flex items-center space-x-2">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Perfil" className="w-10 h-10 rounded-full" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-200" />
                )}
              </button>
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-30">
                  <div className="px-4 py-3 border-b border-slate-200">
                    <p className="text-sm font-semibold text-slate-800 truncate">{user?.displayName}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <nav className="py-1">
                    <a href="/" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                      Ver Landing Page
                    </a>
                  </nav>
                  <div className="border-t border-slate-200 px-4 py-2">
                    <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md">
                      Sair
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {view === 'editor' ? renderEditor() : <HistoryDashboard history={history} onLoadHistory={handleLoadHistory} onClearHistory={handleClearHistory} />}
      </main>
      <footer className="text-center py-6 text-sm text-slate-500">
        Criado com Gemini API
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      console.error("Authentication failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><SparkleIcon className="w-12 h-12 text-blue-600 animate-spin" /></div>;
  }

  return user ? <AppShell user={user} onLogout={handleLogout} /> : <LandingPage onLogin={handleLogin} />;
};

export default App;
