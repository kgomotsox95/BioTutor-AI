
import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { generateBiologyQuiz } from '../services/geminiService';

const QuizModule: React.FC = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [topic, setTopic] = useState('General Biology');

  const startQuiz = async () => {
    setIsLoading(true);
    try {
      const q = await generateBiologyQuiz(topic);
      setQuestions(q);
      setCurrentIdx(0);
      setScore(0);
      setShowResult(false);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (idx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
    setIsAnswered(true);
    if (idx === questions[currentIdx].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-4"></div>
        <h2 className="text-2xl font-bold text-slate-800">Preparing your Quiz...</h2>
        <p className="text-slate-500 mt-2">BioTutor is scanning the biology database.</p>
      </div>
    );
  }

  if (questions.length === 0 || showResult) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 max-w-2xl mx-auto text-center">
        {showResult ? (
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-emerald-50 w-full">
            <div className="text-6xl mb-6">🧬</div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Quiz Complete!</h2>
            <p className="text-slate-500 mb-8">You scored <span className="text-emerald-600 font-bold text-2xl">{score}</span> out of {questions.length}</p>
            <div className="space-y-4">
               <button 
                onClick={() => setQuestions([])}
                className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg"
              >
                Try Another Topic
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 w-full text-left">
            <h2 className="text-3xl font-bold text-slate-800 mb-6 heading-font">Ready for a Challenge?</h2>
            <p className="text-slate-600 mb-8 text-lg">Test your knowledge with an AI-generated biology quiz.</p>
            
            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Select Topic</label>
            <select 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl mb-8 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option>General Biology</option>
              <option>Cell Biology & Mitochondria</option>
              <option>Human Anatomy</option>
              <option>Plant Reproduction</option>
              <option>Evolution & Genetics</option>
              <option>Ecology & Food Webs</option>
            </select>

            <button 
              onClick={startQuiz}
              className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
            >
              Generate 5 Questions
            </button>
          </div>
        )}
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  return (
    <div className="h-full p-4 md:p-12 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <span className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-bold">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 text-sm">Topic:</span>
            <span className="text-slate-700 font-semibold">{topic}</span>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 leading-snug">{currentQ.question}</h2>
          <div className="space-y-4">
            {currentQ.options.map((opt, i) => {
              let style = "border-slate-200 hover:border-emerald-300 hover:bg-emerald-50";
              if (isAnswered) {
                if (i === currentQ.correctAnswer) style = "bg-green-100 border-green-500 text-green-800";
                else if (i === selectedAnswer) style = "bg-red-100 border-red-500 text-red-800";
                else style = "opacity-50 grayscale border-slate-200";
              }
              return (
                <button
                  key={i}
                  disabled={isAnswered}
                  onClick={() => handleAnswer(i)}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group ${style}`}
                >
                  <span className="font-medium text-lg">{opt}</span>
                  {isAnswered && i === currentQ.correctAnswer && <i className="fas fa-check-circle text-green-600"></i>}
                  {isAnswered && i === selectedAnswer && i !== currentQ.correctAnswer && <i className="fas fa-times-circle text-red-600"></i>}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-bottom-2 duration-300">
              <h4 className="font-bold text-slate-800 mb-2 flex items-center space-x-2">
                <i className="fas fa-lightbulb text-amber-500"></i>
                <span>Explanation</span>
              </h4>
              <p className="text-slate-600 italic">{currentQ.explanation}</p>
            </div>
          )}
        </div>

        {isAnswered && (
          <button 
            onClick={nextQuestion}
            className="w-full bg-emerald-600 text-white font-bold py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center justify-center space-x-3"
          >
            <span>{currentIdx < questions.length - 1 ? "Next Question" : "See Results"}</span>
            <i className="fas fa-arrow-right"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizModule;
