import React, { useState, useEffect } from 'react';
import { translations } from '../translations';
import type { Language } from '../types';
import { LogoIcon } from './icons/Icons';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
  language: Language;
  setLanguage: (language: Language) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, language, setLanguage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const t = translations[language];

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const success = await onLogin(email, password);
    if (success) {
        if (rememberMe) {
            localStorage.setItem('rememberedEmail', email);
        } else {
            localStorage.removeItem('rememberedEmail');
        }
    } else {
      setError(t.loginError);
    }
    setIsLoading(false);
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen bg-[#040404] text-white p-4">
      <div className="text-center max-w-sm w-full">
        <LogoIcon className="w-20 h-20 mx-auto mb-6 animate-spin" />
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">{t.loginTitle}</h1>
        <p className="text-gray-400 text-sm mb-8">
            {t.loginDescription}
            {/* IMPORTANTE: Substitua o link abaixo pelo URL da sua página de vendas real. */}
            <a 
                href="https://sua-pagina-de-vendas.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-semibold text-[#7A98FF] hover:underline transition-colors"
            >
                {t.loginDescriptionLink}
            </a>
        </p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            className="w-full px-4 py-3 bg-[#171717] border border-[#222222] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7A98FF] transition-all"
            required
            autoFocus
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.passwordPlaceholder}
            className="w-full px-4 py-3 bg-[#171717] border border-[#222222] rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7A98FF] transition-all"
            required
          />
          <div className="flex items-center self-start gap-2">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#7A98FF] bg-[#171717] border-[#222222] rounded focus:ring-[#7A98FF] focus:ring-offset-black focus:ring-2 cursor-pointer"
            />
            <label htmlFor="remember-me" className="text-sm text-gray-400 cursor-pointer">
              {t.rememberMeLabel}
            </label>
          </div>
          {error && <p className="text-red-500 text-sm text-left -mt-2">{error}</p>}
          <button
            type="submit"
            disabled={!email.trim() || !password.trim() || isLoading}
            className="w-full px-4 py-3 bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] text-white font-bold rounded-lg shadow-[0_2px_10px_rgba(0,162,255,0.4)] hover:shadow-[0_2px_15px_rgba(0,162,255,0.6)] disabled:bg-none disabled:bg-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#7A98FF] focus:ring-offset-2 focus:ring-offset-black"
          >
            {isLoading ? '...' : t.loginButton}
          </button>
        </form>

        <div className="mt-8 text-center">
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