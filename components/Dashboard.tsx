import React from 'react';
import { Calendar, Users, Trophy, Activity } from 'lucide-react';
import { ViewState, Language } from '../types';
import { translations } from '../translations';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
  lang: Language;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, lang }) => {
  const t = translations[lang];
  
  const stats = [
    { label: t.totalStudents, value: '142', icon: <Users className="text-blue-500" />, change: '+5%' },
    { label: t.classes, value: '6', icon: <Calendar className="text-purple-500" />, change: '2' },
    { label: t.averageGrade, value: '14.5/20', icon: <Trophy className="text-yellow-500" />, change: '+1.2' },
    { label: t.activeSessions, value: '12', icon: <Activity className="text-emerald-500" />, change: '...' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">{t[ViewState.DASHBOARD]}</h2>
        <span className="text-sm text-gray-500">{new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                {stat.icon}
              </div>
              <span className="text-xs font-semibold px-2 py-1 bg-green-50 text-green-600 rounded-full">
                {stat.change}
              </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Panel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">{t.todaySchedule}</h3>
          <div className="space-y-4">
            {[
              { time: '08:00 - 10:00', class: '3ème B', activity: 'Badminton', location: 'Gymnase A' },
              { time: '10:00 - 12:00', class: '6ème A', activity: 'Course d\'orientation', location: 'Extérieur' },
              { time: '14:00 - 16:00', class: 'Terminal S', activity: 'Musculation', location: 'Salle B' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors border-l-4 rtl:border-l-0 rtl:border-r-4 border-emerald-500 bg-white shadow-sm">
                <div className="w-24 font-mono text-sm text-gray-500 shrink-0 text-center">{item.time}</div>
                <div className="flex-1 ml-4 rtl:ml-0 rtl:mr-4">
                  <h4 className="font-semibold text-gray-900">{item.class}</h4>
                  <p className="text-sm text-gray-600">{item.activity}</p>
                </div>
                <div className="text-xs font-medium bg-gray-100 px-3 py-1 rounded-full text-gray-600">
                  {item.location}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 rounded-xl shadow-lg text-white">
          <h3 className="text-lg font-bold mb-4">{t.quickActions}</h3>
          <p className="mb-6 text-emerald-100 text-sm">{t.quickActionDesc}</p>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => onNavigate(ViewState.LESSON_PLANNER)}
              className="bg-white/10 hover:bg-white/20 p-4 rounded-lg text-left rtl:text-right transition-colors"
            >
              <span className="block text-2xl mb-2">🤖</span>
              <span className="font-medium text-sm block">{t.btnGenerateLesson}</span>
            </button>
             <button 
               onClick={() => onNavigate(ViewState.CLASSES)}
               className="bg-white/10 hover:bg-white/20 p-4 rounded-lg text-left rtl:text-right transition-colors"
             >
              <span className="block text-2xl mb-2">📝</span>
              <span className="font-medium text-sm block">{t.btnEvaluate}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;