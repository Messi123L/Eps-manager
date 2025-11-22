import React, { useState } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { User, Mail, MapPin, Briefcase, CheckCircle, Save } from 'lucide-react';

interface ProfileManagerProps {
  lang: Language;
}

const ProfileManager: React.FC<ProfileManagerProps> = ({ lang }) => {
  const t = translations[lang];
  const [saved, setSaved] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Prof. Jean Dubois',
    role: 'Professeur EPS Certifié',
    school: 'Collège Victor Hugo',
    email: 'jean.dubois@education.fr',
    bio: 'Passionné de sports collectifs et de course d\'orientation. Enseignant depuis 10 ans avec une spécialisation dans l\'inclusion sportive.',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock save
    setTimeout(() => {
      setSaved(true);
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
          <User className="text-emerald-600" size={28} />
          {t.profileTitle}
        </h2>
        <p className="text-gray-500 mt-2">{t.profileDesc}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Profile Card Preview */}
        <div className="w-full md:w-1/3">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center sticky top-6">
            <div className="w-32 h-32 bg-emerald-100 rounded-full mx-auto flex items-center justify-center text-emerald-600 text-4xl font-bold mb-4">
              {formData.name.charAt(0)}
            </div>
            <h3 className="text-xl font-bold text-gray-900">{formData.name}</h3>
            <p className="text-emerald-600 font-medium mb-4">{formData.role}</p>
            
            <div className="space-y-3 text-sm text-gray-600 text-left bg-gray-50 p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <Briefcase size={16} className="shrink-0" />
                <span>{formData.school}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="shrink-0" />
                <span className="truncate">{formData.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelName}</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelRole}</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelSchool}</label>
              <div className="relative">
                <MapPin size={18} className="absolute top-3 left-3 text-gray-400" />
                <input
                  type="text"
                  name="school"
                  value={formData.school}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelEmail}</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.labelBio}</label>
              <textarea
                name="bio"
                rows={4}
                value={formData.bio}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
              />
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
               {saved ? (
                <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg animate-fade-in">
                  <CheckCircle size={18} />
                  <span className="font-medium text-sm">{t.saved}</span>
                </div>
              ) : <span></span>}

              <button 
                type="submit" 
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
              >
                <Save size={18} />
                {t.btnSave}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileManager;