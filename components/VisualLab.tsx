
import React, { useState } from 'react';
import { generateBiologyImage } from '../services/geminiService';

const VisualLab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    try {
      const img = await generateBiologyImage(prompt);
      setGeneratedImg(img);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "Plant cell structure",
    "Cross section of a human heart",
    "Stages of Mitosis",
    "DNA double helix ladder",
    "Butterfly life cycle",
    "Photosynthesis process"
  ];

  return (
    <div className="h-full p-6 md:p-12 bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-slate-800 heading-font mb-4">Visual Biology Lab</h2>
          <p className="text-slate-600 text-lg">Describe any biological structure, and I'll generate a visual diagram for you.</p>
        </header>

        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 mb-10">
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Structure of a mitochondrion with labels"
              className="flex-1 bg-slate-50 border border-slate-200 p-5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-lg"
            />
            <button 
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="bg-emerald-600 text-white px-8 py-5 rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-emerald-100 min-w-[160px]"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <i className="fas fa-magic"></i>
                  <span>Visualize</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button 
                key={i}
                onClick={() => setPrompt(s)}
                className="text-sm px-4 py-2 bg-slate-50 text-slate-600 rounded-full hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {generatedImg && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-500">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800">Generated Diagram</h3>
                <a href={generatedImg} download="biology-diagram.png" className="text-emerald-600 font-bold hover:underline flex items-center space-x-2">
                  <i className="fas fa-download"></i>
                  <span>Save Image</span>
                </a>
             </div>
             <div className="rounded-2xl overflow-hidden border-4 border-slate-50 aspect-square flex items-center justify-center bg-slate-100">
               <img src={generatedImg} alt="Generated Biology Diagram" className="w-full h-full object-contain" />
             </div>
             <p className="mt-6 text-slate-500 italic text-center text-sm">"This is an AI-generated scientific visualization of {prompt}."</p>
          </div>
        )}

        {!generatedImg && !isLoading && (
          <div className="bg-emerald-50 rounded-3xl p-12 text-center border-2 border-dashed border-emerald-200">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
              <i className="fas fa-image"></i>
            </div>
            <p className="text-emerald-800 font-medium">Your generated diagram will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualLab;
