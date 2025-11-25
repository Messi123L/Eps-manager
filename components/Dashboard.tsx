
import React from 'react';
import { Calendar, Users, Trophy, Activity, CloudSun, Wind, MapPin, Clock, ArrowRight } from 'lucide-react';
import { ViewState, Language } from '../types';
import { translations } from '../translations';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
  lang: Language;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, lang }) => {
  const t = translations[lang];
  
  const stats = [
    { label: t.totalStudents, value: '142', icon: <Users className="text-white" />, color: 'bg-blue-500', change: '+5%' },
    { label: t.classes, value: '6', icon: <Calendar className="text-white" />, color: 'bg-purple-500', change: '2' },
    { label: t.averageGrade, value: '14.5', icon: <Trophy className="text-white" />, color: 'bg-yellow-500', change: '+1.2' },
    { label: t.activeSessions, value: '12', icon: <Activity className="text-white" />, color: 'bg-emerald-500', change: '...' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 tracking-tight">{t[ViewState.DASHBOARD]}</h2>
          <span className="text-sm text-gray-500 font-medium capitalize">
            {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
        
        {/* Weather Widget (Mock) */}
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-help" title={t.weatherRain}>
          <div className="bg-orange-50 p-2 rounded-full">
            <CloudSun className="text-orange-500" size={24} />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.weatherTitle}</div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-800">18°C</span>
              <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">{t.weatherGood}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl shadow-md ${stat.color} bg-opacity-90 group-hover:bg-opacity-100 transition-colors`}>
                {stat.icon}
              </div>
              <span className="text-xs font-bold px-2 py-1 bg-gray-50 text-gray-600 rounded-lg">
                {stat.change}
              </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full">
        {/* Recent Activity Panel */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-bold text-gray-800">{t.todaySchedule}</h3>
             <button className="text-sm text-emerald-600 font-medium hover:underline">{t.activeSessions}</button>
          </div>
         
          <div className="space-y-4">
            {[
              { time: '08:00', end: '10:00', class: '3ème B', activity: 'Badminton', location: 'Gymnase A', status: 'done' },
              { time: '10:00', end: '12:00', class: '6ème A', activity: 'Course d\'orientation', location: 'Extérieur', status: 'active' },
              { time: '14:00', end: '16:00', class: 'Terminal S', activity: 'Musculation', location: 'Salle B', status: 'upcoming' },
            ].map((item, idx) => (
              <div key={idx} className={`relative flex items-center p-4 rounded-xl transition-all border-l-4 rtl:border-l-0 rtl:border-r-4 ${
                item.status === 'active' 
                  ? 'bg-emerald-50 border-emerald-500 shadow-sm' 
                  : item.status === 'done' 
                    ? 'bg-gray-50 border-gray-300 opacity-70' 
                    : 'bg-white border-blue-500 shadow-sm'
              }`}>
                <div className="flex flex-col items-center justify-center w-16 shrink-0 border-r rtl:border-r-0 rtl:border-l border-gray-200 pr-4 rtl:pr-0 rtl:pl-4">
                  <span className="text-lg font-bold text-gray-800">{item.time}</span>
                  <span className="text-xs text-gray-400">{item.end}</span>
                </div>
                <div className="flex-1 px-4">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-gray-900 text-lg">{item.class}</h4>
                    {item.status === 'active' && (
                       <span className="animate-pulse w-2 h-2 bg-emerald-500 rounded-full"></span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 font-medium">{item.activity}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold bg-white/50 px-3 py-1.5 rounded-lg text-gray-600">
                  <MapPin size={14} />
                  {item.location}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Quick Actions & Next Class */}
        <div className="space-y-6 flex flex-col">
          {/* Next Class Card */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl"></div>
             <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">{t.nextClass}</h3>
             <div className="flex items-end gap-2 mb-4">
               <span className="text-4xl font-bold">14:00</span>
               <span className="text-slate-400 mb-1">Salle B</span>
             </div>
             <div className="mb-6">
               <p className="text-xl font-bold">Terminal S</p>
               <p className="text-emerald-400 text-sm">Musculation • Cycle Force</p>
             </div>
             <button 
               onClick={() => onNavigate(ViewState.CLASSES)}
               className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
             >
               {t.studentList} <ArrowRight size={14} />
             </button>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 rounded-2xl shadow-lg text-white flex-1">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity size={20} />
              {t.quickActions}
            </h3>
            <p className="mb-6 text-emerald-100 text-sm leading-relaxed">{t.quickActionDesc}</p>
            
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => onNavigate(ViewState.LESSON_PLANNER)}
                className="bg-white/10 hover:bg-white/20 p-4 rounded-xl text-left rtl:text-right transition-colors flex items-center gap-4 group"
              >
                <div className="bg-white/20 p-2 rounded-lg group-hover:scale-110 transition-transform">
                   <span className="text-xl">🤖</span>
                </div>
                <div>
                  <span className="font-bold text-sm block">{t.btnGenerateLesson}</span>
                  <span className="text-xs text-emerald-100 opacity-80">Créer une séance complète</span>
                </div>
              </button>
               <button 
                 onClick={() => onNavigate(ViewState.CLASSES)}
                 className="bg-white/10 hover:bg-white/20 p-4 rounded-xl text-left rtl:text-right transition-colors flex items-center gap-4 group"
               >
                <div className="bg-white/20 p-2 rounded-lg group-hover:scale-110 transition-transform">
                  <span className="text-xl">📝</span>
                </div>
                <div>
                  <span className="font-bold text-sm block">{t.btnEvaluate}</span>
                  <span className="text-xs text-emerald-100 opacity-80">Remplir les bulletins</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
