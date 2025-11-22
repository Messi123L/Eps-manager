import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ClassManager from './components/ClassManager';
import ImageEditor from './components/ImageEditor';
import ChatBot from './components/ChatBot';
import LessonPlanner from './components/LessonPlanner';
import ProfileManager from './components/ProfileManager';
import { ViewState, Language } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [lang, setLang] = useState<Language>('fr');

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard onNavigate={setCurrentView} lang={lang} />;
      case ViewState.CLASSES:
        return <ClassManager lang={lang} />;
      case ViewState.LESSON_PLANNER:
        return <LessonPlanner lang={lang} />;
      case ViewState.IMAGE_EDITOR:
        return <ImageEditor />; // Keeping mostly visual, language impact low
      case ViewState.AI_CHAT:
        return <ChatBot />;
      case ViewState.PROFILE:
        return <ProfileManager lang={lang} />;
      default:
        return <Dashboard onNavigate={setCurrentView} lang={lang} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="print:hidden flex-shrink-0">
        <Sidebar 
          currentView={currentView} 
          onNavigate={setCurrentView} 
          lang={lang}
          setLang={setLang}
        />
      </div>
      
      <main className="flex-1 overflow-y-auto print:overflow-visible">
        <div className="p-8 max-w-7xl mx-auto min-h-full print:p-0 print:max-w-none">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;