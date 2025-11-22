import React, { useState, useRef } from 'react';
import { editImageWithPrompt, generateImage } from '../services/geminiService';
import { Upload, Wand2, Image as ImageIcon, Loader2, Download, PlusSquare } from 'lucide-react';

type Mode = 'EDIT' | 'GENERATE';

const ImageEditor: React.FC = () => {
  const [mode, setMode] = useState<Mode>('EDIT');
  
  // Common State
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Edit Mode State
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate Mode State
  const [createdImage, setCreatedImage] = useState<string | null>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("L'image est trop volumineuse. Max 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt.trim()) return;
    
    if (mode === 'EDIT' && !originalImage) return;

    setLoading(true);
    setError(null);
    
    try {
      if (mode === 'EDIT' && originalImage) {
        const result = await editImageWithPrompt(originalImage, prompt);
        if (result) {
          setEditedImage(result);
        } else {
          setError("L'IA n'a pas renvoyé d'image. Essayez une instruction différente.");
        }
      } else if (mode === 'GENERATE') {
        const result = await generateImage(prompt);
        if (result) {
          setCreatedImage(result);
        } else {
          setError("L'IA n'a pas pu générer l'image.");
        }
      }
    } catch (err) {
      setError("Une erreur technique est survenue.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Wand2 className="text-purple-600" />
            Studio Photo IA
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Modifiez vos photos ou créez des illustrations pédagogiques.
          </p>
        </div>
        
        {/* Mode Switcher */}
        <div className="bg-gray-100 p-1 rounded-lg flex">
          <button
            onClick={() => setMode('EDIT')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              mode === 'EDIT' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Retouche Photo
          </button>
          <button
            onClick={() => setMode('GENERATE')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              mode === 'GENERATE' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Création Image
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
        
        {/* Input Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center bg-gray-50 p-4 rounded-lg">
           <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          
          {mode === 'EDIT' && (
            <button 
              onClick={triggerFileInput}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm whitespace-nowrap"
            >
              <Upload size={18} />
              {originalImage ? 'Changer l\'image' : 'Importer'}
            </button>
          )}

          <div className="flex-1 w-full flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'EDIT' 
                ? "Ex: Ajouter un filtre rétro, supprimer l'arrière-plan..." 
                : "Ex: Schéma tactique basketball 3 contre 3, vue de dessus, style minimaliste"}
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={loading || (mode === 'EDIT' && !originalImage)}
            />
            <button
              onClick={handleAction}
              disabled={loading || !prompt.trim() || (mode === 'EDIT' && !originalImage)}
              className={`px-6 py-2 rounded-lg font-medium flex items-center gap-2 text-white transition-all whitespace-nowrap ${
                loading || !prompt.trim() || (mode === 'EDIT' && !originalImage)
                  ? 'bg-purple-300 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-700 shadow-md hover:shadow-lg'
              }`}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
              {mode === 'EDIT' ? 'Modifier' : 'Générer'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Workspace Area */}
        {mode === 'EDIT' ? (
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 min-h-[400px]">
            {/* Original */}
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                <ImageIcon size={16} /> Originale
              </h3>
              <div className="flex-1 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative group">
                {originalImage ? (
                  <img 
                    src={originalImage} 
                    alt="Original" 
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-6 cursor-pointer" onClick={triggerFileInput}>
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3 hover:bg-gray-300 transition-colors">
                      <Upload className="text-gray-400" size={24} />
                    </div>
                    <p className="text-gray-500">Cliquez pour importer une image</p>
                  </div>
                )}
              </div>
            </div>

            {/* Edited */}
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                <Wand2 size={16} /> Résultat IA
              </h3>
              <div className="flex-1 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative">
                {loading ? (
                  <div className="text-center">
                    <Loader2 className="animate-spin text-purple-600 mx-auto mb-3" size={32} />
                    <p className="text-purple-600 font-medium animate-pulse">L'IA travaille...</p>
                  </div>
                ) : editedImage ? (
                  <>
                    <img 
                      src={editedImage} 
                      alt="Edited" 
                      className="max-w-full max-h-full object-contain"
                    />
                    <a 
                      href={editedImage} 
                      download="eps-edited-image.png"
                      className="absolute bottom-4 right-4 bg-white p-2 rounded-full shadow-lg text-gray-700 hover:text-purple-600 transition-colors"
                      title="Télécharger"
                    >
                      <Download size={20} />
                    </a>
                  </>
                ) : (
                  <div className="text-center p-6 text-gray-400">
                    <p>Le résultat apparaîtra ici</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          // GENERATE MODE VIEW
          <div className="flex-1 flex flex-col">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-2">
              <PlusSquare size={16} /> Image Générée
            </h3>
            <div className="flex-1 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative min-h-[400px]">
               {loading ? (
                  <div className="text-center">
                    <Loader2 className="animate-spin text-purple-600 mx-auto mb-3" size={32} />
                    <p className="text-purple-600 font-medium animate-pulse">Création de l'illustration en cours...</p>
                  </div>
                ) : createdImage ? (
                  <>
                    <img 
                      src={createdImage} 
                      alt="Generated" 
                      className="max-w-full max-h-full object-contain"
                    />
                    <a 
                      href={createdImage} 
                      download="eps-generated-image.png"
                      className="absolute bottom-4 right-4 bg-white p-2 rounded-full shadow-lg text-gray-700 hover:text-purple-600 transition-colors"
                      title="Télécharger"
                    >
                      <Download size={20} />
                    </a>
                  </>
                ) : (
                  <div className="text-center p-6 text-gray-400">
                    <Wand2 className="mx-auto mb-3 text-gray-300" size={48} />
                    <p>Entrez une description pour générer une image</p>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;