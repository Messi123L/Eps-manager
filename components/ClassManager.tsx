import React, { useState, useEffect } from 'react';
import { ClassGroup, Student, Language, HistoryEntry, StudentStatus } from '../types';
import { translations } from '../translations';
import { 
  User, MoreVertical, Plus, Trash2, X, Loader2, Sparkles, 
  Activity, History, UserPlus, Search, Filter, Calendar, 
  FileText, Trophy, AlertTriangle, Printer, Download,
  CheckCircle, XCircle, Clock, AlertOctagon, Save, Edit, Pencil
} from 'lucide-react';
import { generateStudentEvaluation } from '../services/geminiService';

// Helpers for mock data
const getRandomDate = (daysBack: number) => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
  return date.toISOString();
};

// Initial mock data
const initialClasses: ClassGroup[] = [
  {
    id: '1',
    name: '3ème B',
    level: 'Collège',
    schedule: 'Lundi 08:00',
    students: Array(8).fill(null).map((_, i) => ({
      id: `s-${i}`,
      name: `Élève ${i + 1}`,
      gender: i % 2 === 0 ? 'M' : 'F',
      status: i === 0 ? 'ABSENT' : i === 3 ? 'EXEMPT' : 'PRESENT',
      medicalInfo: i === 3 ? 'Entorse cheville' : i === 5 ? 'Asthme effort' : '',
      birthDate: '2009-05-15',
      attendance: 90 + Math.floor(Math.random() * 10),
      performance: 12 + Math.floor(Math.random() * 8),
      skills: {
        physical: 10 + Math.floor(Math.random() * 10),
        technical: 8 + Math.floor(Math.random() * 12),
        tactical: 5 + Math.floor(Math.random() * 15),
        mental: 12 + Math.floor(Math.random() * 8),
      },
      notes: ['Excellent esprit d\'équipe'],
      history: ([
        {
          id: `h-${i}-1`,
          date: getRandomDate(2),
          type: 'NOTE',
          title: 'Comportement',
          comment: 'A aidé à ranger le matériel sans qu\'on lui demande.',
          value: 'Positif'
        },
        {
          id: `h-${i}-2`,
          date: getRandomDate(10),
          type: 'GRADE',
          title: 'Évaluation Badminton',
          value: 14 + Math.floor(Math.random() * 4),
          comment: 'Bon service, déplacement à améliorer.'
        }
      ] as HistoryEntry[]).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }))
  },
  {
    id: '2',
    name: '6ème A',
    level: 'Collège',
    schedule: 'Lundi 10:00',
    students: []
  }
];

interface ClassManagerProps {
  lang: Language;
}

const ClassManager: React.FC<ClassManagerProps> = ({ lang }) => {
  const t = translations[lang];
  
  // Main Data State
  const [classes, setClasses] = useState<ClassGroup[]>(initialClasses);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(initialClasses[0]?.id || null);
  
  // Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'name' | 'level' | 'schedule'>('name');

  const selectedClass = classes.find(c => c.id === selectedClassId);

  // UI States
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classModalMode, setClassModalMode] = useState<'create' | 'edit'>('create');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  
  // Form States
  const [classFormData, setClassFormData] = useState({ id: '', name: '', level: '', schedule: '' });
  const [newStudentData, setNewStudentData] = useState({
    name: '',
    gender: 'M',
    birthDate: '',
    medicalInfo: ''
  });

  // Evaluation State
  const [evalStudent, setEvalStudent] = useState<Student | null>(null);
  const [generatedComment, setGeneratedComment] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Detail View State
  const [detailStudent, setDetailStudent] = useState<Student | null>(null);
  const [detailTab, setDetailTab] = useState<'general' | 'performance' | 'history'>('general');
  const [isEditingStudent, setIsEditingStudent] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Student>>({});

  // --- Filter Logic ---

  const filteredClasses = classes.filter(cls => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    
    switch(filterType) {
      case 'level':
        return cls.level.toLowerCase().includes(term);
      case 'schedule':
        return cls.schedule.toLowerCase().includes(term);
      case 'name':
      default:
        return cls.name.toLowerCase().includes(term);
    }
  });

  // --- Helpers ---

  const getStatusIcon = (status: StudentStatus) => {
    switch(status) {
      case 'PRESENT': return <CheckCircle size={16} className="text-green-500" />;
      case 'ABSENT': return <XCircle size={16} className="text-red-500" />;
      case 'LATE': return <Clock size={16} className="text-orange-500" />;
      case 'SICK': return <Activity size={16} className="text-purple-500" />;
      case 'EXEMPT': return <AlertOctagon size={16} className="text-gray-400" />;
      default: return <CheckCircle size={16} className="text-green-500" />;
    }
  };

  const getStatusColor = (status: StudentStatus) => {
    switch(status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      case 'LATE': return 'bg-orange-100 text-orange-800';
      case 'SICK': return 'bg-purple-100 text-purple-800';
      case 'EXEMPT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // --- CRUD Operations: Classes ---

  const openCreateClassModal = () => {
    setClassModalMode('create');
    setClassFormData({ id: '', name: '', level: '', schedule: '' });
    setClassModalOpen(true);
  };

  const openEditClassModal = (e: React.MouseEvent, cls: ClassGroup) => {
    e.stopPropagation();
    setClassModalMode('edit');
    setClassFormData({ id: cls.id, name: cls.name, level: cls.level, schedule: cls.schedule });
    setClassModalOpen(true);
  };

  const handleSaveClass = () => {
    if (!classFormData.name) return;

    if (classModalMode === 'create') {
      const newClass: ClassGroup = {
        id: Date.now().toString(),
        name: classFormData.name,
        level: classFormData.level || 'N/A',
        schedule: classFormData.schedule || 'N/A',
        students: []
      };
      setClasses([...classes, newClass]);
      setSelectedClassId(newClass.id);
    } else {
      setClasses(classes.map(c => c.id === classFormData.id ? {
        ...c,
        name: classFormData.name,
        level: classFormData.level,
        schedule: classFormData.schedule
      } : c));
    }
    
    setClassModalOpen(false);
  };

  const handleDeleteClass = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm(t.confirmDelete)) {
      const updatedClasses = classes.filter(c => c.id !== id);
      setClasses(updatedClasses);
      if (selectedClassId === id) {
        setSelectedClassId(updatedClasses.length > 0 ? updatedClasses[0].id : null);
        setDetailStudent(null);
      }
    }
  };

  // --- CRUD Operations: Students ---

  const handleAddStudent = () => {
    if (!newStudentData.name || !selectedClassId) return;
    
    // Ensure clean data for new students (no random generation)
    const newStudent: Student = {
      id: `s-${Date.now()}`,
      name: newStudentData.name,
      gender: (newStudentData.gender as 'M' | 'F') || 'M',
      birthDate: newStudentData.birthDate,
      status: 'PRESENT',
      medicalInfo: newStudentData.medicalInfo,
      attendance: 100, // Default start
      performance: 0, // Default start
      skills: { physical: 0, technical: 0, tactical: 0, mental: 0 },
      notes: [],
      history: []
    };

    setClasses(classes.map(cls => {
      if (cls.id === selectedClassId) {
        return { ...cls, students: [...cls.students, newStudent] };
      }
      return cls;
    }));

    setShowAddStudentModal(false);
    setNewStudentData({ name: '', gender: 'M', birthDate: '', medicalInfo: '' });
  };

  const handleDeleteStudent = (e: React.MouseEvent, studentId: string) => {
    e.stopPropagation();
    if (!selectedClassId) return;
    
    if (window.confirm(t.confirmDelete)) {
      setClasses(classes.map(cls => {
        if (cls.id === selectedClassId) {
          return { ...cls, students: cls.students.filter(s => s.id !== studentId) };
        }
        return cls;
      }));
      
      if (detailStudent?.id === studentId) {
        setDetailStudent(null);
      }
    }
  };

  const handleStatusClick = (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    if (!selectedClassId) return;
    
    const statuses: StudentStatus[] = ['PRESENT', 'ABSENT', 'LATE', 'SICK', 'EXEMPT'];
    const currentIndex = statuses.indexOf(student.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    updateStudent(student.id, { status: nextStatus });
  };

  const updateStudent = (studentId: string, updates: Partial<Student>) => {
     if (!selectedClassId) return;
     
     setClasses(prevClasses => prevClasses.map(cls => {
       if (cls.id === selectedClassId) {
         return {
           ...cls,
           students: cls.students.map(s => s.id === studentId ? { ...s, ...updates } : s)
         };
       }
       return cls;
     }));
     
     // If detailed view is open for this student, update it too
     if (detailStudent?.id === studentId) {
       setDetailStudent(prev => prev ? { ...prev, ...updates } : null);
     }
  };

  const saveStudentEdit = () => {
    if (detailStudent) {
      updateStudent(detailStudent.id, editForm);
      setIsEditingStudent(false);
    }
  };

  // --- Exports ---

  const downloadCSV = () => {
    if (!selectedClass) return;
    
    // Headers
    const headers = [t.colName, t.colGender, t.colStatus, t.colAverage, t.colAttendance, t.labelMedical];
    
    // Rows
    const rows = selectedClass.students.map(s => [
      `"${s.name}"`,
      s.gender,
      t[`status_${s.status}` as keyof typeof t] || s.status,
      s.performance,
      s.attendance + '%',
      `"${s.medicalInfo || ''}"`
    ]);
    
    // Combine with BOM for Excel utf-8 compatibility
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedClass.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  // --- AI Evaluation ---

  const handleEvaluate = async (e: React.MouseEvent, student: Student) => {
    e.stopPropagation(); 
    setEvalStudent(student);
    setGeneratedComment('');
    setIsGenerating(true);
    try {
      const contextPrompt = lang === 'ar' && selectedClass
        ? `الصف: ${selectedClass.name} (${selectedClass.level})`
        : `Classe de ${selectedClass?.name} (${selectedClass?.level})`;
        
      const comment = await generateStudentEvaluation(student, contextPrompt);
      setGeneratedComment(comment);
    } catch (error) {
      setGeneratedComment(t.error);
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Render ---

  return (
    <div className="h-full flex flex-col space-y-6 relative">
      <style>{`
        @media print {
          .no-print, button, .sidebar, .header-controls { display: none !important; }
          .print-only { display: block !important; }
          .card-container { box-shadow: none !important; border: none !important; }
          body { background: white !important; font-size: 12pt; }
          .student-table { width: 100% !important; }
          .student-table th, .student-table td { border-bottom: 1px solid #ddd !important; padding: 8px !important; }
        }
      `}</style>

      {/* Header with Actions */}
      <div className="flex justify-between items-center no-print">
        <h2 className="text-2xl font-bold text-gray-800">{t.classManagement}</h2>
        
        <div className="flex gap-2">
          <button 
            onClick={openCreateClassModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm text-sm font-medium"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">{t.newClass}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
        
        {/* Left Panel: Filter & Class List */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4 min-h-0 no-print">
          
          {/* Filter Controls */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3" size={18} />
              <input 
                type="text"
                placeholder={t.searchClasses}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-gray-50 focus:bg-white transition-colors"
              />
            </div>
            <div className="mt-3 flex items-center flex-wrap gap-2 text-sm">
              <span className="text-gray-500 text-xs font-medium flex items-center gap-1">
                <Filter size={12} />
                {t.filterBy}
              </span>
              <div className="flex gap-2">
                {['name', 'level', 'schedule'].map(type => (
                   <button 
                    key={type}
                    onClick={() => setFilterType(type as any)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterType === type ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-500/30' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {type === 'name' ? t.filterName : type === 'level' ? t.filterLevel : t.filterSchedule}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Class List */}
          <div className="flex-1 overflow-y-auto pr-2 pb-20 space-y-3">
            {classes.length === 0 ? (
              <div className="text-center p-8 text-gray-400 border border-dashed border-gray-300 rounded-xl bg-gray-50/50">
                {t.noClasses}
              </div>
            ) : filteredClasses.length === 0 ? (
              <div className="text-center p-8 text-gray-400 border border-dashed border-gray-300 rounded-xl bg-gray-50/50">
                {t.noSearchResults}
              </div>
            ) : (
              filteredClasses.map((cls) => (
                <div 
                  key={cls.id}
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    setDetailStudent(null);
                  }}
                  className={`p-4 rounded-xl cursor-pointer transition-all border group relative ${
                    selectedClassId === cls.id 
                      ? 'bg-white border-emerald-500 shadow-md ring-1 ring-emerald-500' 
                      : 'bg-white border-gray-100 hover:border-emerald-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900">{cls.name}</h3>
                      <p className="text-sm text-gray-500">{cls.level}</p>
                    </div>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {cls.students.length}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-gray-600">
                    <span className={`w-2 h-2 rounded-full mx-2 ${selectedClassId === cls.id ? 'bg-emerald-500' : 'bg-gray-300'}`}></span>
                    {cls.schedule}
                  </div>
                  
                  <div className="absolute top-2 right-2 rtl:left-2 rtl:right-auto flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded-lg shadow-sm">
                     <button 
                      onClick={(e) => openEditClassModal(e, cls)}
                      className="p-1.5 text-gray-400 hover:text-emerald-600 rounded hover:bg-emerald-50"
                      title={t.editClass}
                    >
                      <Pencil size={14} />
                    </button>
                    <button 
                      onClick={(e) => handleDeleteClass(e, cls.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"
                      title={t.deleteClass}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Student List Area */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative min-h-[400px] card-container">
          {selectedClass ? (
            <>
              {/* Top Controls - Class Summary */}
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
                <div>
                  <div className="flex items-center gap-2 group">
                    <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                      {selectedClass.name} 
                      <span className="text-sm font-normal text-gray-500 px-2 py-0.5 bg-gray-200 rounded-full no-print">{selectedClass.students.length}</span>
                    </h3>
                    <button 
                      onClick={(e) => openEditClassModal(e, selectedClass)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-emerald-600"
                      title={t.editClass}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                  
                  {/* Stats Bar */}
                  <div className="flex items-center gap-4 mt-2 text-xs font-medium text-gray-600">
                    <span className="flex items-center gap-1"><div className="w-2 h-2 bg-green-500 rounded-full"></div> {t.statsPresent}: {selectedClass.students.filter(s => s.status === 'PRESENT' || s.status === 'LATE').length}</span>
                    <span className="flex items-center gap-1"><div className="w-2 h-2 bg-red-500 rounded-full"></div> {t.statsAbsent}: {selectedClass.students.filter(s => s.status === 'ABSENT').length}</span>
                    <span className="flex items-center gap-1"><div className="w-2 h-2 bg-gray-400 rounded-full"></div> {t.statsExempt}: {selectedClass.students.filter(s => s.status === 'EXEMPT').length}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 no-print">
                  <button 
                    onClick={downloadCSV}
                    className="text-gray-600 hover:text-emerald-600 p-2 hover:bg-emerald-50 rounded-lg transition-colors"
                    title={t.btnExportCSV}
                  >
                    <Download size={18} />
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="text-gray-600 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                    title={t.btnPrintPDF}
                  >
                    <Printer size={18} />
                  </button>
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <button 
                    onClick={() => setShowAddStudentModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <UserPlus size={16} />
                    <span className="hidden lg:inline">{t.addStudent}</span>
                  </button>
                </div>
              </div>
              
              <div className="overflow-y-auto flex-1 p-0">
                {selectedClass.students.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <UserPlus size={48} className="mb-4 opacity-20" />
                    <p>{t.addStudent}</p>
                  </div>
                ) : (
                  <table className="w-full student-table">
                    <thead className="bg-gray-50 text-left rtl:text-right text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-3 rtl:text-right">{t.colName}</th>
                        <th className="px-6 py-3 rtl:text-right w-24">{t.colStatus}</th>
                        <th className="px-6 py-3 rtl:text-right hidden sm:table-cell w-12">{t.colGender}</th>
                        <th className="px-6 py-3 rtl:text-right hidden sm:table-cell">{t.colMedical}</th>
                        <th className="px-6 py-3 rtl:text-right hidden md:table-cell">{t.colAverage}</th>
                        <th className="px-6 py-3 text-right rtl:text-left no-print">{t.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedClass.students.map((student) => (
                        <tr 
                          key={student.id} 
                          onClick={() => {
                            setDetailStudent(student);
                            setEditForm(student);
                            setIsEditingStudent(false);
                          }}
                          className={`hover:bg-gray-50 transition-colors cursor-pointer group ${detailStudent?.id === student.id ? 'bg-emerald-50' : ''}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 text-xs font-bold border border-slate-200">
                                {student.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                              </div>
                              <div>
                                <span className="text-sm font-medium text-gray-900 block">{student.name}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={(e) => handleStatusClick(e, student)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${getStatusColor(student.status)} no-print border border-transparent hover:border-current`}
                            >
                              {getStatusIcon(student.status)}
                              <span className="hidden xl:inline">{t[`status_${student.status}` as keyof typeof t]}</span>
                            </button>
                            {/* Print only static version */}
                            <div className="hidden print-only text-sm">
                              {t[`status_${student.status}` as keyof typeof t]}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell text-sm text-gray-500">
                             {student.gender}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                             {student.medicalInfo ? (
                               <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded max-w-[150px] truncate" title={student.medicalInfo}>
                                 <Activity size={14} />
                                 <span className="text-xs truncate">{student.medicalInfo}</span>
                               </div>
                             ) : (
                               <span className="text-gray-300 text-xs">-</span>
                             )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              student.performance >= 15 ? 'bg-green-100 text-green-800' : 
                              student.performance >= 10 ? 'bg-blue-100 text-blue-800' : 
                              'bg-red-100 text-red-800'
                            }`}>
                              {student.performance}/20
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right rtl:text-left text-sm font-medium flex justify-end items-center gap-2 no-print">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailStudent(student);
                                setEditForm(student);
                                setIsEditingStudent(true);
                              }}
                              className="text-gray-400 hover:text-emerald-600 bg-gray-50 hover:bg-emerald-50 p-1.5 rounded transition-colors"
                              title={t.editClass}
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              onClick={(e) => handleEvaluate(e, student)}
                              className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 p-1.5 rounded transition-colors"
                              title={t.btnBulletin}
                            >
                              <Sparkles size={16} />
                            </button>
                            <button 
                              onClick={(e) => handleDeleteStudent(e, student.id)}
                              className="text-gray-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded transition-colors"
                              title={t.deleteStudent}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6">
                <p>{t.noClasses}</p>
             </div>
          )}

          {/* Detailed Student Side Panel */}
          {detailStudent && (
            <div className={`absolute top-0 bottom-0 w-full md:w-[500px] bg-white shadow-2xl border-l border-r border-gray-200 flex flex-col z-20 transform transition-transform duration-300 no-print ${
              lang === 'ar' ? 'left-0 border-r' : 'right-0 border-l'
            }`}>
              {/* Panel Header */}
              <div className="p-4 bg-slate-900 text-white flex justify-between items-center shrink-0">
                <h3 className="font-bold flex items-center gap-2">
                  <User size={18} />
                  {t.studentDetails}
                </h3>
                <div className="flex items-center gap-2">
                  {!isEditingStudent && (
                    <button 
                      onClick={() => setIsEditingStudent(true)}
                      className="p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white transition-colors"
                      title="Modifier"
                    >
                      <Edit size={18} />
                    </button>
                  )}
                  <button 
                    onClick={() => setDetailStudent(null)}
                    className="p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Student Profile Header */}
              <div className="p-6 bg-gray-50 border-b border-gray-100 flex items-start gap-4 shrink-0">
                <div className="w-16 h-16 bg-white rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-400 text-2xl font-bold shadow-sm shrink-0">
                  {detailStudent.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  {isEditingStudent ? (
                     <input 
                       type="text" 
                       value={editForm.name}
                       onChange={e => setEditForm({...editForm, name: e.target.value})}
                       className="w-full p-1 border rounded font-bold text-lg mb-1"
                     />
                  ) : (
                    <h4 className="font-bold text-xl text-gray-800 truncate" title={detailStudent.name}>{detailStudent.name}</h4>
                  )}
                  
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(detailStudent.status)} border-current bg-opacity-50`}>
                       {t[`status_${detailStudent.status}` as keyof typeof t]}
                    </span>
                    <span className="px-2 py-0.5 bg-white border border-gray-200 rounded text-xs font-medium text-gray-500">
                        {selectedClass?.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200">
                <button 
                  onClick={() => setDetailTab('general')}
                  className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${detailTab === 'general' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  {t.tabGeneral}
                </button>
                <button 
                  onClick={() => setDetailTab('performance')}
                  className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${detailTab === 'performance' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  {t.tabPerformance}
                </button>
                <button 
                  onClick={() => setDetailTab('history')}
                  className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${detailTab === 'history' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  {t.tabHistory}
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {detailTab === 'general' && (
                   <div className="space-y-6">
                      {/* Health Section */}
                      <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                         <h5 className="text-red-800 font-bold flex items-center gap-2 mb-2 text-sm">
                           <Activity size={16} /> {t.labelMedical}
                         </h5>
                         {isEditingStudent ? (
                           <textarea 
                             value={editForm.medicalInfo || ''}
                             onChange={e => setEditForm({...editForm, medicalInfo: e.target.value})}
                             className="w-full p-2 border border-red-200 rounded text-sm focus:ring-red-500 focus:border-red-500"
                             rows={3}
                             placeholder="Aucune information médicale (Allergies, Dispense...)"
                           />
                         ) : (
                           <p className="text-sm text-gray-700">
                             {detailStudent.medicalInfo || <span className="text-gray-400 italic">Aucune information signalée.</span>}
                           </p>
                         )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">{t.labelBirthDate}</label>
                          {isEditingStudent ? (
                            <input 
                              type="date" 
                              value={editForm.birthDate || ''}
                              onChange={e => setEditForm({...editForm, birthDate: e.target.value})}
                              className="w-full p-2 border rounded text-sm"
                            />
                          ) : (
                            <div className="p-2 bg-gray-50 rounded text-sm border border-gray-100">
                              {detailStudent.birthDate || '-'}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">{t.labelGender}</label>
                           {isEditingStudent ? (
                            <select 
                              value={editForm.gender}
                              onChange={e => setEditForm({...editForm, gender: e.target.value as 'M' | 'F'})}
                              className="w-full p-2 border rounded text-sm"
                            >
                              <option value="M">M</option>
                              <option value="F">F</option>
                            </select>
                          ) : (
                            <div className="p-2 bg-gray-50 rounded text-sm border border-gray-100">
                              {detailStudent.gender === 'M' ? 'Homme' : 'Femme'}
                            </div>
                          )}
                        </div>
                      </div>
                   </div>
                )}

                {detailTab === 'performance' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                      <span className="font-bold text-emerald-900">{t.colAverage}</span>
                      <span className="text-2xl font-bold text-emerald-600">{detailStudent.performance}/20</span>
                    </div>

                    <div>
                      <h5 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Activity size={16} /> {t.skills}
                      </h5>
                      <div className="space-y-4">
                        {[
                          { label: t.skillPhysical, key: 'physical', color: 'bg-red-400' },
                          { label: t.skillTechnical, key: 'technical', color: 'bg-blue-400' },
                          { label: t.skillTactical, key: 'tactical', color: 'bg-purple-400' },
                          { label: t.skillMental, key: 'mental', color: 'bg-yellow-400' },
                        ].map(skill => {
                          const val = detailStudent.skills?.[skill.key as keyof typeof detailStudent.skills] || 0;
                          return (
                            <div key={skill.key}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="text-gray-600">{skill.label}</span>
                                <span className="font-bold text-gray-800">{val}/20</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${skill.color}`} style={{ width: `${(val / 20) * 100}%` }}></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {detailTab === 'history' && (
                  <div className="space-y-4">
                    <h5 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <History size={16} /> {t.timeline}
                    </h5>
                    <div className="relative border-l-2 rtl:border-l-0 rtl:border-r-2 border-gray-200 ml-3 rtl:ml-0 rtl:mr-3 space-y-6">
                      {(detailStudent.history || []).length > 0 ? (
                        detailStudent.history.map((item) => (
                          <div key={item.id} className="relative pl-6 rtl:pl-0 rtl:pr-6">
                            <div className={`absolute -left-[9px] rtl:left-auto rtl:-right-[9px] top-0 w-4 h-4 rounded-full border-2 border-white ring-1 ring-gray-200 ${
                              item.type === 'GRADE' ? 'bg-yellow-400' :
                              item.type === 'ATTENDANCE' ? 'bg-orange-400' : 'bg-blue-400'
                            }`}></div>
                            
                            <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                              <Calendar size={10} />
                              {new Date(item.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}
                            </div>
                            
                            <div className="p-3 rounded-lg border bg-white border-gray-100 shadow-sm">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-sm text-gray-800">{item.title}</span>
                                {item.value && (
                                  <span className="ml-auto text-xs font-bold px-2 py-0.5 bg-gray-100 rounded-full">
                                    {item.value}
                                  </span>
                                )}
                              </div>
                              {item.comment && (
                                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                  {item.comment}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="pl-6 rtl:pl-0 rtl:pr-6 text-sm text-gray-400 italic">
                          Aucun historique.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Footer Actions */}
              <div className="p-4 border-t border-gray-200 bg-gray-50 shrink-0 flex gap-3">
                 {isEditingStudent ? (
                   <>
                    <button 
                      onClick={() => setIsEditingStudent(false)}
                      className="flex-1 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                      {t.cancel}
                    </button>
                    <button 
                      onClick={saveStudentEdit}
                      className="flex-1 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Save size={16} />
                      {t.save}
                    </button>
                   </>
                 ) : (
                   <button 
                    onClick={(e) => handleEvaluate(e, detailStudent)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                   >
                     <Sparkles size={16} />
                     {t.btnBulletin}
                   </button>
                 )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- Modals --- */}

      {/* Add/Edit Class Modal */}
      {classModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
             <h3 className="text-xl font-bold text-gray-800 mb-4">
               {classModalMode === 'create' ? t.modalAddClass : t.modalEditClass}
             </h3>
             <div className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelClassName}</label>
                 <input 
                    type="text" 
                    value={classFormData.name}
                    onChange={(e) => setClassFormData({...classFormData, name: e.target.value})}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    autoFocus
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelLevel}</label>
                 <input 
                    type="text" 
                    value={classFormData.level}
                    onChange={(e) => setClassFormData({...classFormData, level: e.target.value})}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelSchedule}</label>
                 <input 
                    type="text" 
                    value={classFormData.schedule}
                    onChange={(e) => setClassFormData({...classFormData, schedule: e.target.value})}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                 />
               </div>
             </div>
             <div className="mt-6 flex justify-end gap-3">
               <button onClick={() => setClassModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t.cancel}</button>
               <button onClick={handleSaveClass} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">
                 {classModalMode === 'create' ? t.create : t.update}
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
             <h3 className="text-xl font-bold text-gray-800 mb-4">{t.modalAddStudent}</h3>
             <div className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelStudentName}</label>
                 <input 
                    type="text" 
                    value={newStudentData.name}
                    onChange={(e) => setNewStudentData({...newStudentData, name: e.target.value})}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    autoFocus
                 />
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelGender}</label>
                   <select 
                      value={newStudentData.gender}
                      onChange={(e) => setNewStudentData({...newStudentData, gender: e.target.value})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                   >
                     <option value="M">M</option>
                     <option value="F">F</option>
                   </select>
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelBirthDate}</label>
                   <input 
                      type="date" 
                      value={newStudentData.birthDate}
                      onChange={(e) => setNewStudentData({...newStudentData, birthDate: e.target.value})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                   />
                 </div>
               </div>

               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelMedical}</label>
                 <textarea 
                    value={newStudentData.medicalInfo}
                    onChange={(e) => setNewStudentData({...newStudentData, medicalInfo: e.target.value})}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    rows={2}
                    placeholder="Allergies, asthme, dispenses..."
                 />
               </div>
             </div>
             <div className="mt-6 flex justify-end gap-3">
               <button onClick={() => setShowAddStudentModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t.cancel}</button>
               <button onClick={handleAddStudent} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">{t.create}</button>
             </div>
          </div>
        </div>
      )}

      {/* AI Evaluation Modal */}
      {evalStudent && (
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="text-lg font-bold text-emerald-900 flex items-center gap-2">
                <Sparkles size={18} />
                AI Generator
              </h3>
              <button onClick={() => setEvalStudent(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-bold text-xl">
                  {evalStudent.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{evalStudent.name}</h4>
                  <p className="text-sm text-gray-500">{t.colAverage}: {evalStudent.performance}/20 | {t.colAttendance}: {evalStudent.attendance}%</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 min-h-[150px]">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3 py-8">
                    <Loader2 className="animate-spin text-emerald-600" size={32} />
                    <p className="text-sm text-emerald-600 animate-pulse">{t.loading}</p>
                  </div>
                ) : (
                  <div className="prose prose-sm text-gray-700 rtl:text-right">
                    <p className="italic text-gray-500 mb-2 text-xs uppercase tracking-wider">Gemini:</p>
                    {generatedComment}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button 
                onClick={() => setEvalStudent(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
              >
                {t.cancel}
              </button>
              <button 
                onClick={() => setEvalStudent(null)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-sm transition-colors flex items-center gap-2"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassManager;