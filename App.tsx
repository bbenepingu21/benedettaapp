
import React, { useState, useEffect, useCallback } from 'react';
import { GraduationData, AIContent, TodoItem, JournalEntry } from './types';
import CountdownTimer from './components/CountdownTimer';
import SettingsModal from './components/SettingsModal';
import TodoList from './components/TodoList';
import Journal from './components/Journal';
import TogaTransform from './components/TogaTransform';
import SupportChat from './components/SupportChat';
import { generateMotivationalSpeech, generateGraduationImage } from './services/geminiService';

const App: React.FC = () => {
  const [data, setData] = useState<GraduationData>(() => {
    const saved = localStorage.getItem('graduation_data');
    if (saved) return JSON.parse(saved);
    
    const defaultDate = new Date();
    defaultDate.setMonth(defaultDate.getMonth() + 3);
    const dateStr = defaultDate.toISOString().split('T')[0];
    return {
      name: 'Futuro Dottore',
      date: `${dateStr}T10:00`,
      degree: 'il tuo corso di studi'
    };
  });

  const getEmojiForText = (text: string): string => {
    const t = text.toLowerCase();
    if (t.includes('tesi') || t.includes('rilegare') || t.includes('stampare')) return '📚';
    if (t.includes('vestito') || t.includes('abito') || t.includes('scarpe')) return '👔';
    if (t.includes('corona') || t.includes('alloro')) return '🌿';
    if (t.includes('festa') || t.includes('party') || t.includes('rinfresco') || t.includes('cena')) return '🥂';
    if (t.includes('inviti') || t.includes('parenti') || t.includes('amici')) return '✉️';
    if (t.includes('foto') || t.includes('fotografo')) return '📸';
    if (t.includes('tocco') || t.includes('cappello')) return '🎓';
    if (t.includes('bomboniere') || t.includes('regalo')) return '🎁';
    if (t.includes('viaggio') || t.includes('vacanza')) return '✈️';
    return '🎯';
  };

  const [todos, setTodos] = useState<TodoItem[]>(() => {
    const saved = localStorage.getItem('graduation_todos');
    if (saved) return JSON.parse(saved);
    
    return [
      { id: '1', text: "Rilegare e stampare la tesi", completed: false, emoji: '📚' },
      { id: '2', text: "Comprare il vestito perfetto", completed: false, emoji: '👔' },
      { id: '3', text: "Prenotare la corona d'alloro", completed: false, emoji: '🌿' },
      { id: '4', text: "Organizzare la festa di laurea", completed: false, emoji: '🥂' },
      { id: '5', text: "Inviare gli inviti ad amici e parenti", completed: false, emoji: '✉️' },
    ];
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('graduation_journal');
    return saved ? JSON.parse(saved) : [];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTodoOpen, setIsTodoOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isTogaOpen, setIsTogaOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [aiContent, setAiContent] = useState<AIContent>({
    speech: '',
    loading: false
  });

  useEffect(() => {
    localStorage.setItem('graduation_todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('graduation_journal', JSON.stringify(journalEntries));
  }, [journalEntries]);

  const fetchAIContent = useCallback(async (name: string, degree: string) => {
    setAiContent(prev => ({ ...prev, loading: true, error: undefined }));
    try {
      const speech = await generateMotivationalSpeech(name, degree);
      const imageUrl = await generateGraduationImage(degree);
      setAiContent({
        speech,
        imageUrl: imageUrl || undefined,
        loading: false
      });
    } catch (err) {
      setAiContent({
        speech: "Il tuo futuro è luminoso. Continua a studiare con passione!",
        loading: false,
        error: "Impossibile caricare i contenuti AI al momento."
      });
    }
  }, []);

  useEffect(() => {
    fetchAIContent(data.name, data.degree);
  }, [fetchAIContent, data.name, data.degree]);

  const handleSaveData = (newData: GraduationData) => {
    setData(newData);
    localStorage.setItem('graduation_data', JSON.stringify(newData));
    setIsModalOpen(false);
    fetchAIContent(newData.name, newData.degree);
  };

  const addTodo = (text: string) => {
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text,
      completed: false,
      emoji: getEmojiForText(text)
    };
    setTodos([newTodo, ...todos]);
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const addJournalEntry = (content: string, mood: string) => {
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      content,
      mood,
      date: new Date().toISOString(),
    };
    setJournalEntries([newEntry, ...journalEntries]);
  };

  const deleteJournalEntry = (id: string) => {
    setJournalEntries(journalEntries.filter(e => e.id !== id));
  };

  const formatTargetDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('it-IT', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-40">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100">L</div>
            <span className="font-serif text-xl tracking-tight">Countdown Laurea</span>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-500"
            title="Impostazioni"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-8">
        {/* Main Countdown Card */}
        <section className="bg-indigo-900 rounded-[2rem] p-8 md:p-12 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
          <div className="relative z-10 text-center">
            <h1 className="text-3xl md:text-5xl font-serif mb-2">Manca poco, {data.name}!</h1>
            <p className="text-indigo-200 text-lg mb-8 italic">Il tuo traguardo in {data.degree} ti aspetta.</p>
            
            <CountdownTimer targetDate={data.date} />
            
            <div className="mt-8 flex items-center justify-center gap-2 text-indigo-100/80 bg-white/10 w-fit mx-auto px-4 py-2 rounded-full backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <span className="text-sm font-medium">Appuntamento: {formatTargetDate(data.date)}</span>
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/20 rounded-full -ml-10 -mb-10 blur-2xl"></div>
        </section>

        {/* AI Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path></svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800">Parole di Saggezza (AI)</h2>
            </div>
            
            {aiContent.loading ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-10">
                <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-sm text-slate-400 animate-pulse">Generando il tuo discorso...</p>
              </div>
            ) : (
              <div className="flex-1">
                <blockquote className="text-lg text-slate-600 leading-relaxed italic border-l-4 border-indigo-200 pl-4 py-2">
                  "{aiContent.speech}"
                </blockquote>
              </div>
            )}
            
            <button 
              onClick={() => fetchAIContent(data.name, data.degree)}
              disabled={aiContent.loading}
              className="mt-6 text-indigo-600 font-semibold text-sm hover:underline disabled:opacity-50 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path></svg>
              Rigenera ispirazione
            </button>
          </section>

          <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800">Vision Board (AI)</h2>
            </div>

            <div className="flex-1 flex items-center justify-center">
              {aiContent.loading ? (
                <div className="w-full aspect-video bg-slate-50 rounded-2xl animate-pulse flex items-center justify-center">
                   <p className="text-sm text-slate-400">Dipingendo il tuo successo...</p>
                </div>
              ) : aiContent.imageUrl ? (
                <img 
                  src={aiContent.imageUrl} 
                  alt="Vision Board della laurea" 
                  className="w-full aspect-video object-cover rounded-2xl shadow-inner border border-slate-100"
                />
              ) : (
                <div className="w-full aspect-video bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 px-4 text-center text-sm">Nessuna immagine generata. Prova a ricaricare.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 left-0 right-0 flex flex-wrap justify-center gap-3 px-4 z-40 pointer-events-none">
        {/* Todo Button */}
        <button 
          onClick={() => setIsTodoOpen(true)}
          className="pointer-events-auto bg-indigo-600 text-white px-5 md:px-6 py-4 rounded-full shadow-2xl shadow-indigo-300 flex items-center gap-3 font-bold hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="bg-white/20 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </div>
          <span className="hidden sm:inline text-sm">IL TUO PERCORSO</span>
          <span className="sm:hidden text-sm">TO DO</span>
          {todos.filter(t => !t.completed).length > 0 && (
            <span className="bg-white text-indigo-600 text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-black">
              {todos.filter(t => !t.completed).length}
            </span>
          )}
        </button>

        {/* Toga Transform Button */}
        <button 
          onClick={() => setIsTogaOpen(true)}
          className="pointer-events-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white px-6 md:px-8 py-4 rounded-full shadow-2xl shadow-fuchsia-300 flex items-center gap-3 font-bold hover:scale-110 active:scale-95 transition-all group border-2 border-white/20"
        >
          <div className="text-xl group-hover:rotate-12 transition-transform">🎓</div>
          <span className="text-sm">PENSATI LAUREATO</span>
        </button>

        {/* Chat Support Button */}
        <button 
          onClick={() => setIsChatOpen(true)}
          className="pointer-events-auto bg-cyan-600 text-white px-6 md:px-8 py-4 rounded-full shadow-2xl shadow-cyan-300 flex items-center gap-3 font-bold hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="bg-white/20 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </div>
          <span className="text-sm">CHAT SUPPORTO</span>
        </button>

        {/* Journal Button */}
        <button 
          onClick={() => setIsJournalOpen(true)}
          className="pointer-events-auto bg-emerald-600 text-white px-5 md:px-6 py-4 rounded-full shadow-2xl shadow-emerald-300 flex items-center gap-3 font-bold hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="bg-white/20 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          </div>
          <span className="hidden sm:inline text-sm">DIARIO DI BORDO</span>
          <span className="sm:hidden text-sm">DIARIO</span>
        </button>
      </div>

      {/* Modals */}
      {isModalOpen && (
        <SettingsModal 
          currentData={data} 
          onSave={handleSaveData} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}

      {isTodoOpen && (
        <TodoList 
          todos={todos}
          onAdd={addTodo}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onClose={() => setIsTodoOpen(false)}
        />
      )}

      {isJournalOpen && (
        <Journal 
          entries={journalEntries}
          onAdd={addJournalEntry}
          onDelete={deleteJournalEntry}
          onClose={() => setIsJournalOpen(false)}
        />
      )}

      {isTogaOpen && (
        <TogaTransform 
          onClose={() => setIsTogaOpen(false)}
        />
      )}

      {isChatOpen && (
        <SupportChat 
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
