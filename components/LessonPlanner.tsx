
import React, { useState } from 'react';
import { generateLessonPlan } from '../services/geminiService';
import { LessonPlan, Language } from '../types';
import { translations } from '../translations';
import { ClipboardList, Clock, Target, Loader2, Download, ChevronRight, PlayCircle, AlertCircle, Save, BookOpen, Trash2, Plus } from 'lucide-react';

const sports = ['Basket-ball', 'Football', 'Volley-ball', 'Badminton', 'Athlétisme', 'Gymnastique', 'Natation', 'Course d\'orientation', 'Ultimate', 'Danse', 'Musculation'];
const levels = ['6ème (Cycle 3)', '5ème (Cycle 4)', '4ème (Cycle 4)', '3ème (Cycle 4)', 'Lycée (Seconde)', 'Lycée (Première/Terminale)'];
const durations = ['55 min', '1h30', '2h00'];

// Initial mock data for library
const initialLibrary: LessonPlan[] = [];

interface LessonPlannerProps {
  lang: Language;
}

const LessonPlanner: React.FC<LessonPlannerProps> = ({ lang }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'generate' | 'library'>('generate');
  
  // Generator State
  const [sport, setSport] = useState(sports[0]);
  const [level, setLevel] = useState(levels[0]);
  const [duration, setDuration] = useState(durations[1]);
  const [focus, setFocus] = useState('');
  const [plan, setPlan] = useState<LessonPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Library State
  const [library, setLibrary] = useState<LessonPlan[]>(initialLibrary);
  const [viewingPlan, setViewingPlan] = useState<LessonPlan | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleGenerate = async () => {
    if (!focus.trim()) return;
    setLoading(true);
    setPlan(null);
    setViewingPlan(null);
    setError(null);
    setSaveSuccess(false);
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

  const handleSavePlan = () => {
    if (!plan) return;
    const newPlan: LessonPlan = {
      ...plan,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setLibrary([newPlan, ...library]);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeletePlan = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(window.confirm(t.confirmDelete)) {
      setLibrary(library.filter(p => p.id !== id));
      if (viewingPlan?.id === id) setViewingPlan(null);
    }
  };

  // Component to render a plan detail (reused for generated and library view)
  const PlanDetail = ({ data, isSavedView }: { data: LessonPlan, isSavedView?: boolean }) => (
    <div className="flex flex-col h-full bg-white animate-fade-in">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 sticky top-0 z-10">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">{data.topic}</h2>
            <p className="text-emerald-400 font-medium mt-1">{data.level} • {data.objective}</p>
            {data.createdAt && (
              <p className="text-xs text-slate-500 mt-1">
                {new Date(data.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            {!isSavedView && (
              <button 
                onClick={handleSavePlan}
                disabled={saveSuccess}
                className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
                  saveSuccess ? 'bg-green-600 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <Save size={18} />
                {saveSuccess ? t.lpSavedSuccess : t.lpBtnSave}
              </button>
            )}
            <button className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors text-white" title={t.btnPrintPDF}>
              <Download size={20} />
            </button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {(data.materialsNeeded || []).length > 0 ? (data.materialsNeeded || []).map((mat, i) => (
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
        {data.warmup && (
          <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-yellow-400 pl-6 rtl:pl-0 rtl:pr-6 py-1">
            <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-yellow-400 border-4 border-white"></div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <PlayCircle size={20} className="text-yellow-500" />
                {data.warmup.title || t.lpWarmup}
              </h3>
              <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                <Clock size={14} /> {data.warmup.duration}
              </span>
            </div>
            <p className="text-gray-600 mb-4 text-sm">{data.warmup.description}</p>
            <ul className="space-y-2">
              {(data.warmup.drills || []).length > 0 ? (data.warmup.drills || []).map((drill, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg">
                  <ChevronRight size={16} className={`mt-0.5 text-yellow-600 flex-shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                  {drill}
                </li>
              )) : <li className="text-sm text-gray-500 italic">-</li>}
            </ul>
          </section>
        )}

        {/* Main */}
        {data.mainActivity && (
          <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-emerald-500 pl-6 rtl:pl-0 rtl:pr-6 py-1">
            <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-emerald-500 border-4 border-white"></div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Target size={20} className="text-emerald-600" />
                {data.mainActivity.title || t.lpMain}
              </h3>
              <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                <Clock size={14} /> {data.mainActivity.duration}
              </span>
            </div>
            <p className="text-gray-600 mb-4 text-sm">{data.mainActivity.description}</p>
            <ul className="space-y-2">
              {(data.mainActivity.drills || []).length > 0 ? (data.mainActivity.drills || []).map((drill, i) => (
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
        {data.cooldown && (
          <section className="relative border-l-4 rtl:border-l-0 rtl:border-r-4 border-blue-400 pl-6 rtl:pl-0 rtl:pr-6 py-1">
            <div className="absolute -left-[11px] rtl:left-auto rtl:-right-[11px] top-0 w-5 h-5 rounded-full bg-blue-400 border-4 border-white"></div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Clock size={20} className="text-blue-500" />
                {data.cooldown.title || t.lpCooldown}
              </h3>
              <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                <Clock size={14} /> {data.cooldown.duration}
              </span>
            </div>
            <p className="text-gray-600 mb-4 text-sm">{data.cooldown.description}</p>
            <ul className="space-y-2">
              {(data.cooldown.drills || []).length > 0 ? (data.cooldown.drills || []).map((drill, i) => (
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
  );

  return (
    <div className="h-full flex flex-col gap-4">
       {/* Top Navigation */}
       <div className="flex bg-white rounded-xl shadow-sm border border-gray-100 p-1 w-fit">
          <button 
            onClick={() => setActiveTab('generate')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'generate' ? 'bg-emerald-100 text-emerald-800' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Plus size={16} />
            {t.lpNew}
          </button>
          <div className="w-px bg-gray-200 mx-1"></div>
          <button 
             onClick={() => setActiveTab('library')}
             className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'library' ? 'bg-blue-100 text-blue-800' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <BookOpen size={16} />
            {t.lpLibrary}
            <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">{library.length}</span>
          </button>
       </div>

       {activeTab === 'generate' ? (
          <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
            {/* Configuration Sidebar */}
            <div className="w-full lg:w-80 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex-shrink-0 h-fit overflow-y-auto max-h-full">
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
                    className="w-full rounded-lg border-gray-300 border p-2.5 h-32 resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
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

            {/* Generator Output */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
              {!plan && !loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50">
                  <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                    <ClipboardList size={48} className="text-emerald-200" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-600">{t.lpNoPlan}</h3>
                  <p className="max-w-md mt-2 text-sm text-gray-500">
                    {lang === 'ar' ? 'قم بإعداد المعلمات على اليسار واضغط على إنشاء.' : 'Configurez les paramètres à gauche et décrivez votre objectif pédagogique pour générer une séance complète.'}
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
                <PlanDetail data={plan} />
              ) : null}
            </div>
          </div>
       ) : (
         /* Library View */
         <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
            {/* List */}
            <div className="w-full lg:w-1/3 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-700">{t.lpLibrary}</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {library.length === 0 ? (
                  <div className="text-center p-8 text-gray-400 italic">
                    {t.lpNoSaved}
                  </div>
                ) : (
                  library.map(savedPlan => (
                    <div 
                      key={savedPlan.id}
                      onClick={() => setViewingPlan(savedPlan)}
                      className={`p-4 rounded-lg cursor-pointer border transition-all hover:shadow-sm ${
                        viewingPlan?.id === savedPlan.id 
                          ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-200' 
                          : 'bg-white border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-gray-800 line-clamp-1">{savedPlan.topic}</h4>
                        <button 
                          onClick={(e) => handleDeletePlan(e, savedPlan.id!)}
                          className="text-gray-300 hover:text-red-500 p-1 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-emerald-600 font-medium mt-1">{savedPlan.level}</p>
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">{savedPlan.objective}</p>
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-50">
                        <span className="text-[10px] text-gray-400">
                          {new Date(savedPlan.createdAt!).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}
                        </span>
                         <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {savedPlan.mainActivity.duration}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Viewer */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
              {viewingPlan ? (
                <PlanDetail data={viewingPlan} isSavedView={true} />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50">
                  <BookOpen size={48} className="text-blue-200 mb-4" />
                  <p>{lang === 'ar' ? 'اختر درسًا من القائمة لعرضه.' : 'Sélectionnez une séance dans la liste pour voir les détails.'}</p>
                </div>
              )}
            </div>
         </div>
       )}
    </div>
  );
};

export default LessonPlanner;
