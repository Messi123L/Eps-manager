import React, { useState } from 'react';
import { generateLessonPlan } from '../services/geminiService';
import { LessonPlan, Language } from '../types';
import { translations } from '../translations';
import { ClipboardList, Clock, Target, Loader2, Download, ChevronRight, PlayCircle, AlertCircle } from 'lucide-react';

const sports = ['Basket-ball', 'Football', 'Volley-ball', 'Badminton', 'Athlétisme', 'Gymnastique', 'Natation', 'Course d\'orientation'];
const levels = ['6ème (Cycle 3)', '5ème (Cycle 4)', '4ème (Cycle 4)', '3ème (Cycle 4)', 'Lycée (Seconde)', 'Lycée (Première/Terminale)'];
const durations = ['55 min', '1h30', '2h00'];

interface LessonPlannerProps {
  lang: Language;
}

const LessonPlanner: React.FC<LessonPlannerProps> = ({ lang }) => {
  const t = translations[lang];
  const [sport, setSport] = useState(sports[0]);
  const [level, setLevel] = useState(levels[0]);
  const [duration, setDuration] = useState(durations[1]);
  const [focus, setFocus] = useState('');
  const [plan, setPlan] = useState<LessonPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!focus.trim()) return;
    setLoading(true);
    setPlan(null);
    setError(null);
    try {
      const result = await generateLessonPlan(sport, level, duration, focus);
      if (result) {
        setPlan(result);
      } else {
        setError(lang === 'ar' ? "لم يتمكن الذكاء الاصطناعي من إنشاء خطة. حاول مرة أخرى." : "L'IA n'a pas pu générer un plan valide. Veuillez réessayer.");
      }
    } catch (error) {
      console.error(error);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Configuration Sidebar */}
      <div className="w-full lg:w-80 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex-shrink-0 h-fit">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <ClipboardList className="text-emerald-600" />
          {t.lpTitle}
        </h2>
        
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.lpSport}</label>
            <select 
              value={sport} 
              onChange={(e) => setSport(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
            >
              {sports.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.lpLevel}</label>
            <select 
              value={level} 
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
            >
              {levels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.lpDuration}</label>
            <select 
              value={duration} 
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
            >
              {durations.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.lpObjective}</label>
            <textarea 
              value={focus} 
              onChange={(e) => setFocus(e.target.value)}
              placeholder={t.lpObjectivePlaceholder}
              className="w-full rounded-lg border-gray-300 border p-2.5 h-24 resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !focus}
            className={`w-full py-3 rounded-lg font-bold text-white shadow-sm transition-all flex items-center justify-center gap-2 ${
              loading || !focus 
                ? 'bg-emerald-300 cursor-not-allowed' 
                : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-md'
            }`}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Target size={20} />}
            {t.lpBtnGenerate}
          </button>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Plan Display */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
        {!plan && !loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <ClipboardList size={40} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-600">{t.lpNoPlan}</h3>
            <p className="max-w-md mt-2 text-sm opacity-70">
              {lang === 'ar' ? 'قم بإعداد المعلمات على اليسار واضغط على إنشاء.' : 'Configurez les paramètres à gauche et décrivez votre objectif.'}
            </p>
          </div>
        ) : loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
            <Loader2 className="animate-spin text-emerald-600" size={48} />
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-800">{t.loading}</h3>
              <p className="text-gray-500 text-sm">{lang === 'ar' ? 'جاري تصميم الدرس...' : 'L\'IA structure la séance...'}</p>
            </div>
          </div>
        ) : plan ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="bg-slate-900 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">{plan.topic}</h2>
                  <p className="text-emerald-400 font-medium mt-1">{plan.level} • {plan.objective}</p>
                </div>
                <button className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors">
                  <Download size={20} />
                </button>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {(plan.materialsNeeded || []).length > 0 ? (plan.materialsNeeded || []).map((mat, i) => (
                  <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-xs border border-white/10">
                    {mat}
                  </span>
                )) : (
                  <span className="text-xs text-gray-400 italic">-</span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Warmup */}
              {plan.warmup && (
                <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-yellow-400 pl-6 rtl:pl-0 rtl:pr-6 py-1">
                  <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-yellow-400 border-4 border-white"></div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <PlayCircle size={20} className="text-yellow-500" />
                      {plan.warmup.title || t.lpWarmup}
                    </h3>
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                      <Clock size={14} /> {plan.warmup.duration}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 text-sm">{plan.warmup.description}</p>
                  <ul className="space-y-2">
                    {(plan.warmup.drills || []).length > 0 ? (plan.warmup.drills || []).map((drill, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg">
                        <ChevronRight size={16} className={`mt-0.5 text-yellow-600 flex-shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                        {drill}
                      </li>
                    )) : <li className="text-sm text-gray-500 italic">-</li>}
                  </ul>
                </section>
              )}

              {/* Main */}
              {plan.mainActivity && (
                <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-emerald-500 pl-6 rtl:pl-0 rtl:pr-6 py-1">
                  <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-emerald-500 border-4 border-white"></div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <Target size={20} className="text-emerald-600" />
                      {plan.mainActivity.title || t.lpMain}
                    </h3>
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                      <Clock size={14} /> {plan.mainActivity.duration}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 text-sm">{plan.mainActivity.description}</p>
                  <ul className="space-y-2">
                    {(plan.mainActivity.drills || []).length > 0 ? (plan.mainActivity.drills || []).map((drill, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                        <div className="w-6 h-6 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-800 text-xs font-bold flex-shrink-0">
                          {i + 1}
                        </div>
                        {drill}
                      </li>
                    )) : <li className="text-sm text-gray-500 italic">-</li>}
                  </ul>
                </section>
              )}

              {/* Cooldown */}
              {plan.cooldown && (
                <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-blue-400 pl-6 rtl:pl-0 rtl:pr-6 py-1">
                  <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-blue-400 border-4 border-white"></div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <Clock size={20} className="text-blue-500" />
                      {plan.cooldown.title || t.lpCooldown}
                    </h3>
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                      <Clock size={14} /> {plan.cooldown.duration}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 text-sm">{plan.cooldown.description}</p>
                  <ul className="space-y-2">
                    {(plan.cooldown.drills || []).length > 0 ? (plan.cooldown.drills || []).map((drill, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                        <ChevronRight size={16} className={`mt-0.5 text-blue-600 flex-shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                        {drill}
                      </li>
                    )) : <li className="text-sm text-gray-500 italic">-</li>}
                  </ul>
                </section>
              )}

            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default LessonPlanner;