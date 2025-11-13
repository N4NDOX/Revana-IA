
import React, { useState } from 'react';
import type { ChatMode, Language } from '../types';
import { translations } from '../translations';
import { CloseIcon, LogoIcon, MenuIcon, PowerOffIcon } from './icons/Icons';

interface HeaderProps {
  mode: ChatMode;
  setMode: (mode: ChatMode) => void;
  language: Language;
  chatPanelWidth: number;
  onLogout: () => void;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({ mode, setMode, language, chatPanelWidth, onLogout, userEmail }) => {
  const t = translations[language];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isSmallLayout = chatPanelWidth < 1024;

  const modes: { id: ChatMode; label: string; description: string }[] = [
    { id: 'builder', label: t.builderModeLabel, description: t.builderModeDesc },
    { id: 'standard', label: t.standardModeLabel, description: t.standardModeDesc },
    { id: 'fast', label: t.fastModeLabel, description: t.fastModeDesc },
  ];
  
  const activeMode = modes.find(m => m.id === mode);

  const ModeButtons = ({ isMobile }: { isMobile?: boolean }) => (
    <>
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => {
            setMode(m.id);
            if (isMobile) setIsMenuOpen(false);
          }}
          className={`px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7A98FF] focus:ring-offset-2 focus:ring-offset-black whitespace-nowrap ${
            isMobile ? 'w-full text-left' : ''
          } ${
            mode === m.id ? 'bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] text-white shadow-[0_1px_8px_rgba(0,162,255,0.4)]' : 'bg-[#171717] text-gray-300 hover:bg-[#1A1A1A] border border-[#222222]'
          }`}
        >
          {m.label}
        </button>
      ))}
    </>
  );

  return (
    <>
      <header className="relative p-4 border-b border-[#171717] bg-black z-10">
        <div className={`flex ${isSmallLayout ? 'flex-col' : 'flex-row justify-between items-center'}`}>
          <div className={`flex ${isSmallLayout ? 'flex-col items-center gap-2 text-center' : 'flex-row items-center gap-4 text-left'}`}>
            <LogoIcon />
            <div>
              <h1 className="text-3xl md:text-2xl font-bold text-white">{t.headerTitle}</h1>
              <p className="text-xs text-gray-400">{activeMode?.description}</p>
            </div>
          </div>

          {!isSmallLayout ? (
             <div className="flex items-center gap-2">
               <ModeButtons />
                <div className="flex items-center gap-2 pl-2 border-l border-gray-700">
                    <span className="text-sm text-gray-400 truncate max-w-[150px]">{userEmail}</span>
                    <button 
                        onClick={onLogout}
                        className="p-2 text-white bg-red-600 hover:bg-red-700 rounded-full shadow-[0_1px_8px_rgba(239,68,68,0.4)] hover:shadow-[0_1px_12px_rgba(239,68,68,0.6)] transition-all"
                        title={t.logoutButtonLabel}
                    >
                        <PowerOffIcon />
                    </button>
                </div>
             </div>
          ) : (
            <div className="absolute top-4 right-4">
              <button 
                onClick={() => setIsMenuOpen(true)}
                className="p-2 text-gray-300 hover:text-white"
                aria-label="Open menu"
              >
                <MenuIcon />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile/Tablet Menu Modal */}
      {isMenuOpen && (
        <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-md z-50 grid place-items-center p-4" 
          onClick={() => setIsMenuOpen(false)}
        >
          <div 
            className="bg-[#101010] rounded-lg p-6 w-full max-w-sm border border-[#171717]" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-lg text-white">{t.toolsMenuTitle}</h2>
              <button onClick={() => setIsMenuOpen(false)} className="text-gray-400 hover:text-white">
                <CloseIcon />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-gray-400">{t.modesMenuTitle}</h3>
              <ModeButtons isMobile />
              <div className="pt-3 mt-3 border-t border-gray-700">
                 <p className="text-sm font-semibold text-gray-400 mb-2 truncate">{t.accountLabel} {userEmail}</p>
                 <button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white shadow-[0_1px_8px_rgba(239,68,68,0.4)] hover:shadow-[0_1px_12px_rgba(239,68,68,0.6)] transition-all"
                 >
                    <PowerOffIcon />
                    {t.logoutButtonLabel}
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
