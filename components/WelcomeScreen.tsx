
import React, { useState } from 'react';
import { translations } from '../translations';
import type { Language } from '../types';
import { LogoIcon } from './icons/Icons';

interface WelcomeScreenProps {
  onNameSubmit: (name: string) => void;
  language: Language;
  setLanguage: (language: Language) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNameSubmit, language, setLanguage }) => {
  const [name, setName] = useState('');
  const t = translations[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onNameSubmit(name.trim());
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen bg-[#040404] text-white p-4">
      <div className="text-center max-w-md w-full">
        <LogoIcon className="w-20 h-20 mx-auto mb-6" />
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-[#4F2BFF] to-[#2A00D4] bg-clip-text text-transparent">{t.welcomeTitlePrefix}</span>
          <span className="text-white">{t.welcomeTitleBrand}</span>
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.welcomeNamePlaceholder}
            className="w-full px-4 py-3 bg-[#171717] border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7A98FF] transition-all"
            required
            autoFocus
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full px-4 py-3 bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] text-white font-bold rounded-lg shadow-[0_2px_10px_rgba(0,162,255,0.4)] hover:shadow-[0_2px_15px_rgba(0,162,255,0.6)] disabled:bg-none disabled:bg-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#7A98FF] focus:ring-offset-2 focus:ring-offset-black"
          >
            {t.welcomeStartButton}
          </button>
        </form>

        <div className="mt-8 text-center">
            {/* Fix: Replaced missing translation key `welcomeLanguagePrompt` with existing key `languagePrompt`. */}
            <p className="text-gray-400 mb-3">{t.languagePrompt}</p>
            <div className="flex items-center justify-center space-x-4">
                <button onClick={() => setLanguage('pt')} className={`p-1 rounded-md transition-all duration-200 ${language === 'pt' ? 'opacity-100 ring-2 ring-[#7A98FF]' : 'opacity-60 hover:opacity-100'}`} title="Português (Brasil)">
                    <img src="https://flagcdn.com/br.svg" alt="Bandeira do Brasil" className="w-10 h-auto rounded-sm" />
                </button>
                 <button onClick={() => setLanguage('pt-PT')} className={`p-1 rounded-md transition-all duration-200 ${language === 'pt-PT' ? 'opacity-100 ring-2 ring-[#7A98FF]' : 'opacity-60 hover:opacity-100'}`} title="Português (Portugal)">
                    <img src="https://flagcdn.com/pt.svg" alt="Bandeira de Portugal" className="w-10 h-auto rounded-sm" />
                </button>
                <button onClick={() => setLanguage('en')} className={`p-1 rounded-md transition-all duration-200 ${language === 'en' ? 'opacity-100 ring-2 ring-[#7A98FF]' : 'opacity-60 hover:opacity-100'}`} title="English">
                    <img src="https://flagcdn.com/us.svg" alt="Flag of the United States" className="w-10 h-auto rounded-sm" />
                </button>
                 <button onClick={() => setLanguage('es')} className={`p-1 rounded-md transition-all duration-200 ${language === 'es' ? 'opacity-100 ring-2 ring-[#7A98FF]' : 'opacity-60 hover:opacity-100'}`} title="Español">
                    <img src="https://flagcdn.com/es.svg" alt="Bandera de España" className="w-10 h-auto rounded-sm" />
                </button>
            </div>
        </div>
      </div>
       <footer className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#171717] text-center">
            <p className="text-xs text-gray-500">{t.copyright}</p>
       </footer>
    </div>
  );
};
