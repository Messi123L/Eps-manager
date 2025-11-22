import React from 'react';
import { ViewState, NavItem, Language } from '../types';
import { translations } from '../translations';
import { 
  LayoutDashboard, 
  Users, 
  Image as ImageIcon, 
  MessageSquareText, 
  Dumbbell,
  ClipboardList,
  Languages,
  UserCircle
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, lang, setLang }) => {
  const t = translations[lang];

  const navItems: NavItem[] = [
    { id: ViewState.DASHBOARD, label: t[ViewState.DASHBOARD], icon: <LayoutDashboard size={20} /> },
    { id: ViewState.LESSON_PLANNER, label: t[ViewState.LESSON_PLANNER], icon: <ClipboardList size={20} /> },
    { id: ViewState.CLASSES, label: t[ViewState.CLASSES], icon: <Users size={20} /> },
    { id: ViewState.IMAGE_EDITOR, label: t[ViewState.IMAGE_EDITOR], icon: <ImageIcon size={20} /> },
    { id: ViewState.AI_CHAT, label: t[ViewState.AI_CHAT], icon: <MessageSquareText size={20} /> },
  ];

  const toggleLang = () => {
    setLang(lang === 'fr' ? 'ar' : 'fr');
  };

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0 border-r border-slate-800 flex-shrink-0">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-emerald-500 p-2 rounded-lg shrink-0">
          <Dumbbell size={24} className="text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">EPS Pro</h1>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
              currentView === item.id
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-4">
        <button 
          onClick={toggleLang}
          className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <Languages size={16} />
          {t.langToggle}
        </button>

        <div 
          onClick={() => onNavigate(ViewState.PROFILE)}
          className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-900 text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">
            PF
          </div>
          <div className="text-sm overflow-hidden">
            <p className="font-medium text-white truncate">Prof. Dubois</p>
            <p className="text-slate-400 text-xs truncate">{t[ViewState.PROFILE]}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;