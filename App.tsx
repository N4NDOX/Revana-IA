
import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { generateWebsite, modifyWebsite, streamChatResponse } from './services/geminiService';
import type { ChatMessage, ChatMode, FileContent, WebsiteModificationResponse, Language } from './types';
import { ChatInterface } from './components/ChatInterface';
import { Header } from './components/Header';
import { ChatInput } from './components/ChatInput';
import { LoginScreen } from './components/LoginScreen';
import { translations } from './translations';
import { PreviewPanel } from './components/PreviewPanel';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { supabase } from './services/supabaseClient';
import type { User } from '@supabase/supabase-js';

const getInitialMessageContent = (
  mode: ChatMode, 
  t: typeof translations.en
): string => {
  switch (mode) {
    case 'builder':
      return t.initialBotMessage_builder;
    case 'standard':
      return t.initialBotMessage_standard;
    case 'fast':
      return t.initialBotMessage_fast;
    default:
      return t.initialBotMessage_builder;
  }
};

const getCurrentBrasiliaTime = () => new Date().toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
});

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  currentWebsiteFiles: FileContent[] | null;
  generationTimer?: number;
}

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('pt');
  const [mode, setMode] = useState<ChatMode>('builder');
  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(null);
  const t = useMemo(() => translations[language], [language]);
  
  const [chatStates, setChatStates] = useState<Record<ChatMode, ChatState>>({
    builder: { messages: [], isLoading: false, currentWebsiteFiles: null, generationTimer: 60 },
    standard: { messages: [], isLoading: false, currentWebsiteFiles: null },
    fast: { messages: [], isLoading: false, currentWebsiteFiles: null },
  });

  const [previewMessageId, setPreviewMessageId] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);

  const [chatPanelWidth, setChatPanelWidth] = useState<number>(window.innerWidth / 2);
  const isResizingRef = useRef(false);
  
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const abortControllersRef = useRef<Record<ChatMode, AbortController | null>>({
    builder: null, 
    standard: null, 
    fast: null
  });
  const activeBotMessageIdRef = useRef<Record<ChatMode, string | null>>({ builder: null, standard: null, fast: null });


  const activeState = chatStates[mode];
  const setActiveState = (updater: React.SetStateAction<ChatState>) => {
    setChatStates(prev => ({
      ...prev,
      [mode]: typeof updater === 'function' ? updater(prev[mode]) : updater,
    }));
  };
  
  useEffect(() => {
    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        setAuthenticatedUser(session?.user ?? null);
        if (session?.user) {
            initializeChatStates();
        }
    };
    checkSession();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setAuthenticatedUser(session?.user ?? null);
        if (_event === 'SIGNED_IN') {
          initializeChatStates();
        }
        if (_event === 'SIGNED_OUT') {
           // Optionally clear states on logout
           setChatStates({
              builder: { messages: [], isLoading: false, currentWebsiteFiles: null, generationTimer: 60 },
              standard: { messages: [], isLoading: false, currentWebsiteFiles: null },
              fast: { messages: [], isLoading: false, currentWebsiteFiles: null },
           });
        }
    });

    return () => {
        subscription.unsubscribe();
        (Object.values(chatStates) as ChatState[]).forEach(state => {
            state.messages.forEach(message => {
                if (message.imagePreviewUrl && message.imagePreviewUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(message.imagePreviewUrl);
                }
            });
        });
    };
  }, []); // Run only on mount

  const initializeChatStates = () => {
      const timestamp = getCurrentBrasiliaTime();
      const currentTranslations = translations[language];
      setChatStates({
        builder: {
          messages: [{
            id: 'initial-builder', role: 'bot',
            content: getInitialMessageContent('builder', currentTranslations), timestamp,
          }],
          isLoading: false, currentWebsiteFiles: null, generationTimer: 60
        },
        standard: {
          messages: [{
            id: 'initial-standard', role: 'bot',
            content: getInitialMessageContent('standard', currentTranslations), timestamp,
          }],
          isLoading: false, currentWebsiteFiles: null
        },
        fast: {
          messages: [{
            id: 'initial-fast', role: 'bot',
            content: getInitialMessageContent('fast', currentTranslations), timestamp,
          }],
          isLoading: false, currentWebsiteFiles: null
        },
      });
  }

  const playNotificationSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (!audioContext) return;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.01);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime); 

      oscillator.start(audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.15);
      oscillator.stop(audioContext.currentTime + 0.15);
    } catch (error) {
        console.error("Failed to play sound:", error);
    }
  }, []);

  const handleSendMessage = useCallback(async (input: string, image?: File | null) => {
    const userName = authenticatedUser?.email || 'User';
    if ((!input && !image) || activeState.isLoading || !userName) return;
    
    const currentMode = mode; 
    
    setChatStates(prev => ({
      ...prev,
      [currentMode]: { ...prev[currentMode], isLoading: true, ...(currentMode === 'builder' && { generationTimer: 60 }) }
    }));
    
    const imagePreviewUrl = image ? URL.createObjectURL(image) : undefined;
    const userMessage: ChatMessage = { 
        id: Date.now().toString(), 
        role: 'user', 
        content: input, 
        timestamp: getCurrentBrasiliaTime(),
        imagePreviewUrl
    };
    setChatStates(prev => ({
      ...prev,
      [currentMode]: { ...prev[currentMode], messages: [...prev[currentMode].messages, userMessage] }
    }));


    const botMessageId = (Date.now() + 1).toString();
    activeBotMessageIdRef.current[currentMode] = botMessageId;
    const botMessagePlaceholder: ChatMessage = {
      id: botMessageId,
      role: 'bot',
      content: '',
      files: currentMode === 'builder' ? [] : undefined,
    };
    setChatStates(prev => ({
      ...prev,
      [currentMode]: { ...prev[currentMode], messages: [...prev[currentMode].messages, botMessagePlaceholder] }
    }));
    
    abortControllersRef.current[currentMode] = new AbortController();

    try {
      if (currentMode === 'builder') {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = setInterval(() => {
            setChatStates(prev => {
                const newTime = prev.builder.generationTimer !== undefined && prev.builder.generationTimer > 0 ? prev.builder.generationTimer - 1 : 0;
                return {
                    ...prev,
                    builder: { ...prev.builder, generationTimer: newTime }
                };
            });
        }, 1000);

        const isModification = chatStates[currentMode].currentWebsiteFiles !== null;
        if (isModification) {
          const result: WebsiteModificationResponse = await modifyWebsite(input, chatStates[currentMode].currentWebsiteFiles!, image, abortControllersRef.current[currentMode]!.signal, language, userName);
          
          if (activeBotMessageIdRef.current[currentMode] !== botMessageId) return;
          
          playNotificationSound();
          const botTimestamp = getCurrentBrasiliaTime();

          setChatStates(prev => ({
            ...prev,
            [currentMode]: {
              ...prev[currentMode],
              currentWebsiteFiles: result.files,
              messages: prev[currentMode].messages.map(msg =>
                msg.id === botMessageId ? { ...msg, content: result.summaryOfChanges, files: result.files, timestamp: botTimestamp } : msg
              )
            }
          }));
        } else {
          const files: FileContent[] = await generateWebsite(input, image, abortControllersRef.current[currentMode]!.signal, language, userName);
          
          if (activeBotMessageIdRef.current[currentMode] !== botMessageId) return;

          playNotificationSound();
          const botTimestamp = getCurrentBrasiliaTime();
          setChatStates(prev => ({
            ...prev,
            [currentMode]: {
              ...prev[currentMode],
              currentWebsiteFiles: files,
              messages: prev[currentMode].messages.map(msg =>
                msg.id === botMessageId ? { ...msg, content: t.websiteGeneratedMessage, files, timestamp: botTimestamp } : msg
              )
            }
          }));
        }
      } else {
        const stream = await streamChatResponse(input, image, currentMode, abortControllersRef.current[currentMode]!.signal, language, userName);
        let soundPlayed = false;
        for await (const chunk of stream) {
            if (activeBotMessageIdRef.current[currentMode] !== botMessageId) break; 

            if (!soundPlayed) {
                playNotificationSound();
                soundPlayed = true;
            }
            const chunkText = chunk.text;
             setChatStates(prev => ({
                ...prev,
                [currentMode]: {
                    ...prev[currentMode],
                    messages: prev[currentMode].messages.map(msg => 
                        msg.id === botMessageId ? { ...msg, content: (msg.content || '') + chunkText } : msg
                    )
                }
            }));
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted by user or mode switch.');
      } else {
        if (activeBotMessageIdRef.current[currentMode] === botMessageId) {
            console.error('Error:', error);
            const errorMessage = error.message === 'Received an invalid format from the AI. Please try again.' 
                ? t.invalidFormatErrorMessage 
                : `${t.errorMessagePrefix} ${error.message || t.genericErrorMessage}`;
            setChatStates(prev => ({
                ...prev,
                [currentMode]: {
                    ...prev[currentMode],
                    messages: prev[currentMode].messages.map(msg => 
                        msg.id === botMessageId ? { ...msg, content: errorMessage } : msg
                    )
                }
            }));
        }
      }
    } finally {
        if (activeBotMessageIdRef.current[currentMode] === botMessageId) {
            if (currentMode === 'builder' && timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }

            setChatStates(prev => {
                const finalStateForMode = { ...prev[currentMode] };
                let finalMessages = finalStateForMode.messages;
                const messageToUpdate = finalMessages.find(msg => msg.id === botMessageId);
                
                if (messageToUpdate && !messageToUpdate.timestamp) {
                    const finalTimestamp = getCurrentBrasiliaTime();
                    finalMessages = finalMessages.map(msg =>
                        msg.id === botMessageId ? { ...msg, timestamp: finalTimestamp } : msg
                    );
                }
                return {
                    ...prev,
                    [currentMode]: { ...finalStateForMode, messages: finalMessages, isLoading: false }
                };
            });
            activeBotMessageIdRef.current[currentMode] = null;
            abortControllersRef.current[currentMode] = null;
        }
    }
  }, [mode, activeState, language, t, authenticatedUser, playNotificationSound]);
  
  const handleStop = () => {
    const controller = abortControllersRef.current[mode];
    const activeMessageId = activeBotMessageIdRef.current[mode];

    if (controller && activeMessageId) {
        controller.abort();
        
        if (mode === 'builder' && timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }

        setActiveState(prev => ({
            ...prev,
            isLoading: false,
            messages: prev.messages.map(msg => 
                msg.id === activeMessageId 
                ? { ...msg, content: t.requestCancelledMessage, timestamp: getCurrentBrasiliaTime() }
                : msg
            )
        }));
        
        activeBotMessageIdRef.current[mode] = null;
        abortControllersRef.current[mode] = null;
    }
  };
  
  const handleLogin = async (email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });
    return !error;
  };
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
  }

  const handleRestartChat = () => {
    if (activeState.isLoading && abortControllersRef.current[mode]) {
      abortControllersRef.current[mode]!.abort();
    }
    setChatStates(prev => ({
      ...prev,
      [mode]: {
        messages: [{
          id: `initial-restarted-${mode}`,
          role: 'bot',
          content: getInitialMessageContent(mode, t),
          timestamp: getCurrentBrasiliaTime(),
        }],
        isLoading: false,
        currentWebsiteFiles: mode === 'builder' ? null : prev[mode].currentWebsiteFiles,
        ...(mode === 'builder' && { generationTimer: 60 })
      }
    }));
  };

  const handleOpenPreview = useCallback((files: FileContent[], messageId: string) => {
    if (!files || files.length === 0) return;

    let html = '';
    let css = '';
    let js = '';

    const htmlFile = files.find(f => f.filePath.endsWith('.html'));
    if (!htmlFile) {
      console.error("No HTML file found for preview.");
      return;
    }
    html = htmlFile.fileContent;
    
    files.forEach(file => {
      if (file.filePath.endsWith('.css')) {
        css += file.fileContent + '\n';
      } else if (file.filePath.endsWith('.js')) {
        js += file.fileContent + '\n';
      }
    });

    let finalHtml = html;
    if (css) {
      finalHtml = finalHtml.replace('</head>', `<style>${css}</style></head>`);
    }
    if (js) {
      finalHtml = finalHtml.replace('</body>', `<script>${js}</script></body>`);
    }

    setPreviewHtml(finalHtml);
    setPreviewMessageId(messageId);
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewMessageId(null);
    setPreviewHtml(null);
  }, []);

  const handleOpenImagePreviewModal = useCallback((url: string) => {
    setViewingImageUrl(url);
  }, []);

  const handleCloseImagePreviewModal = useCallback(() => {
    setViewingImageUrl(null);
  }, []);


  // Resizing logic for smoother performance
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const minWidth = 400;
    const maxWidth = window.innerWidth - 300;
    const newWidth = Math.max(minWidth, Math.min(e.clientX, maxWidth));
    setChatPanelWidth(newWidth);
  }, []);

  const handleMouseUp = useCallback(() => {
    isResizingRef.current = false;
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    document.body.style.userSelect = '';
    document.body.style.pointerEvents = '';
  }, [handleMouseMove]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.userSelect = 'none';
    document.body.style.pointerEvents = 'none';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove, handleMouseUp]);

  useEffect(() => {
    const handleResize = () => {
        if (!isResizingRef.current && previewMessageId) {
            const newWidth = Math.max(400, Math.min(window.innerWidth / 2, window.innerWidth - 300));
            setChatPanelWidth(newWidth);
        }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [previewMessageId]);

  if (!authenticatedUser) {
    return <LoginScreen onLogin={handleLogin} language={language} setLanguage={setLanguage} />;
  }

  const isDesktopPreview = previewMessageId && window.innerWidth >= 768;
  const currentChatWidth = isDesktopPreview ? chatPanelWidth : window.innerWidth;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#040404]">
        <div 
          className={`relative flex-shrink-0 flex flex-col h-full bg-[#040404] text-white transition-all duration-200 ease-in-out`}
          style={{width: isDesktopPreview ? `${chatPanelWidth}px` : '100%'}}
        >
          <Header 
            mode={mode} 
            setMode={setMode} 
            language={language}
            chatPanelWidth={currentChatWidth}
            onLogout={handleLogout}
            userEmail={authenticatedUser.email}
          />
          <ChatInterface 
            messages={activeState.messages} 
            isLoading={activeState.isLoading} 
            mode={mode} 
            t={t} 
            userName={authenticatedUser.email || 'User'} 
            onOpenPreview={handleOpenPreview}
            previewMessageId={previewMessageId}
            onClosePreview={handleClosePreview}
            onOpenImagePreviewModal={handleOpenImagePreviewModal}
            generationTimer={activeState.generationTimer}
          />
          <ChatInput 
            onSendMessage={handleSendMessage} 
            isLoading={activeState.isLoading} 
            onStop={handleStop} 
            t={t}
            mode={mode}
            messages={activeState.messages}
            isWebsiteGenerated={activeState.currentWebsiteFiles !== null}
            onRestartChat={handleRestartChat}
          />
        </div>
        {previewMessageId && previewHtml && (
            <>
                {/* Desktop Resizable View */}
                <div onMouseDown={handleMouseDown} className="w-1.5 cursor-col-resize bg-[#1b1c20] hover:bg-[#4F2BFF] transition-colors duration-200 flex-shrink-0 hidden md:block" />
                <div className="flex-1 min-w-[300px] hidden md:block">
                     <PreviewPanel htmlContent={previewHtml} onClose={handleClosePreview} t={t} />
                </div>

                {/* Mobile Overlay View */}
                <div className="fixed inset-0 z-50 md:hidden">
                    <PreviewPanel htmlContent={previewHtml} onClose={handleClosePreview} t={t} />
                </div>
            </>
        )}
        {viewingImageUrl && (
            <ImagePreviewModal 
                imageUrl={viewingImageUrl}
                onClose={handleCloseImagePreviewModal}
                t={t}
            />
        )}
    </div>
  );
};

export default App;