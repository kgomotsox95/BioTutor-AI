
import React, { useState } from 'react';
import { View } from './types';
import TutorChat from './components/TutorChat';
import QuizModule from './components/QuizModule';
import VisualLab from './components/VisualLab';
import VoiceStation from './components/VoiceStation';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>(View.CHAT);

  const NavItem = ({ view, icon, label }: { view: View, icon: string, label: string }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`flex items-center space-x-3 w-full p-4 rounded-xl transition-all duration-200 ${
        activeView === view 
          ? 'bg-emerald-600 text-white shadow-lg' 
          : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
      }`}
    >
      <i className={`fas ${icon} text-lg`}></i>
      <span className="font-semibold">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-8 flex items-center space-x-3">
          <div className="bg-emerald-600 p-2 rounded-lg shadow-md shadow-emerald-200">
            <i className="fas fa-microscope text-white text-xl"></i>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 heading-font">BioTutor AI</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <NavItem view={View.CHAT} icon="fa-comment-dots" label="AI Tutor Chat" />
          <NavItem view={View.QUIZ} icon="fa-vial" label="Bio Quiz" />
          <NavItem view={View.VISUAL_LAB} icon="fa-dna" label="Visual Lab" />
          <NavItem view={View.VOICE_STATION} icon="fa-volume-up" label="Voice Station" />
        </nav>

        <div className="p-6 bg-emerald-50 m-4 rounded-2xl">
          <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">Study Goal</p>
          <div className="h-2 w-full bg-emerald-200 rounded-full">
            <div className="h-full bg-emerald-600 rounded-full w-[65%]"></div>
          </div>
          <p className="text-xs text-emerald-700 mt-2">65% of Cell Biology Quiz completed</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center z-10">
          <h1 className="text-xl font-bold text-emerald-700 heading-font">BioTutor AI</h1>
          <div className="flex space-x-4 text-slate-600 overflow-x-auto">
             <button onClick={() => setActiveView(View.CHAT)} className={activeView === View.CHAT ? 'text-emerald-600' : ''}><i className="fas fa-comment"></i></button>
             <button onClick={() => setActiveView(View.QUIZ)} className={activeView === View.QUIZ ? 'text-emerald-600' : ''}><i className="fas fa-vial"></i></button>
             <button onClick={() => setActiveView(View.VISUAL_LAB)} className={activeView === View.VISUAL_LAB ? 'text-emerald-600' : ''}><i className="fas fa-dna"></i></button>
             <button onClick={() => setActiveView(View.VOICE_STATION)} className={activeView === View.VOICE_STATION ? 'text-emerald-600' : ''}><i className="fas fa-volume-up"></i></button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {activeView === View.CHAT && <TutorChat />}
          {activeView === View.QUIZ && <QuizModule />}
          {activeView === View.VISUAL_LAB && <VisualLab />}
          {activeView === View.VOICE_STATION && <VoiceStation />}
        </div>
      </main>
    </div>
  );
};

export default App;
