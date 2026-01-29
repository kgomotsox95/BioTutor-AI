
import React, { useState, useRef, useEffect } from 'react';
import { Message, BioResponse } from '../types';
import { getTutorResponse } from '../services/geminiService';

const TutorChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: "Hello! I'm BioTutor AI. Ask me anything about Biology, or upload an image of a diagram you're studying!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() && !image) return;

    const userMsg: Message = {
      role: 'user',
      content: input,
      image: image || undefined,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setImage(null);
    setIsLoading(true);

    try {
      const response: BioResponse = await getTutorResponse(input || "What is in this image?", image || undefined);
      
      const modelMsg: Message = {
        role: 'model',
        content: response.answer,
        explanations: response.explanations,
        followUps: response.followUps,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "Sorry, I encountered an error processing your request. Please make sure your question is about Biology.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-100 text-slate-800'
            }`}>
              {msg.image && (
                <img src={msg.image} alt="Uploaded" className="rounded-lg mb-3 max-h-60 w-auto object-cover border border-emerald-100" />
              )}
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              
              {msg.explanations && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="font-bold text-emerald-700 text-sm mb-2">Key Explanations:</h4>
                  <ul className="space-y-2">
                    {msg.explanations.map((ex, i) => (
                      <li key={i} className="flex items-start space-x-2 text-sm text-slate-600">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {msg.followUps && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="font-bold text-emerald-700 text-sm mb-2">Think About This:</h4>
                  <div className="flex flex-wrap gap-2">
                    {msg.followUps.map((fu, i) => (
                      <button 
                        key={i} 
                        onClick={() => setInput(fu)}
                        className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors"
                      >
                        {fu}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4 md:p-6 sticky bottom-0">
        <div className="max-w-4xl mx-auto flex flex-col space-y-3">
          {image && (
            <div className="relative inline-block w-24">
              <img src={image} alt="Preview" className="w-24 h-24 object-cover rounded-xl border-2 border-emerald-500" />
              <button 
                onClick={() => setImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg"
              >
                <i className="fas fa-times text-xs"></i>
              </button>
            </div>
          )}
          
          <div className="flex items-center space-x-3">
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-slate-400 hover:text-emerald-600 transition-colors"
              title="Upload biology diagram"
            >
              <i className="fas fa-camera text-xl"></i>
            </button>
            
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a biology question... (e.g., How does photosynthesis work?)"
              className="flex-1 bg-slate-100 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-700"
            />
            
            <button 
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !image)}
              className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-md shadow-emerald-200"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorChat;
