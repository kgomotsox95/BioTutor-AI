
import React, { useState, useRef } from 'react';
import { textToSpeech, decodeAudioData } from '../services/geminiService';

const VoiceStation: React.FC = () => {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleSpeak = async () => {
    if (!text.trim()) return;
    setIsGenerating(true);

    try {
      const audioBytes = await textToSpeech(text);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const ctx = audioContextRef.current;
      const buffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    } catch (err) {
      console.error("Speech error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const bioTerms = [
    { term: "Homeostasis", def: "The ability of an organism or environment to maintain stability in spite of changes." },
    { term: "Photosynthesis", def: "The process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water." },
    { term: "Cytokinesis", def: "The cytoplasmic division of a cell at the end of mitosis or meiosis, bringing about the separation into two daughter cells." }
  ];

  return (
    <div className="h-full p-6 md:p-12 bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-slate-800 heading-font mb-4">Biology Voice Station</h2>
          <p className="text-slate-600 text-lg">Listen to biology explanations to better understand pronunciation and concepts.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {bioTerms.map((item, idx) => (
            <button 
              key={idx}
              onClick={() => setText(item.def)}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-lg hover:shadow-xl hover:border-emerald-200 transition-all text-left group"
            >
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <i className="fas fa-play"></i>
              </div>
              <h4 className="font-bold text-slate-800 text-lg mb-2">{item.term}</h4>
              <p className="text-slate-500 text-sm line-clamp-3">{item.def}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
           <h3 className="text-xl font-bold text-slate-800 mb-6">Custom Explanation to Audio</h3>
           <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste a paragraph from your biology textbook here..."
            className="w-full h-48 bg-slate-50 border border-slate-200 p-6 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-lg resize-none mb-6"
           />
           <button 
            onClick={handleSpeak}
            disabled={isGenerating || !text.trim()}
            className="w-full bg-slate-800 text-white font-bold py-5 rounded-2xl hover:bg-slate-900 disabled:opacity-50 transition-all flex items-center justify-center space-x-3 shadow-xl"
           >
             {isGenerating ? (
               <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
             ) : (
               <>
                <i className="fas fa-volume-high text-xl"></i>
                <span>Generate Audio Explanation</span>
               </>
             )}
           </button>
           <p className="mt-6 text-center text-slate-400 text-sm">
             <i className="fas fa-info-circle mr-2"></i>
             Using Gemini TTS with a natural scientific narration style.
           </p>
        </div>
      </div>
    </div>
  );
};

export default VoiceStation;
