
import React, { useRef, useEffect } from 'react';
import type { ChatMessage as ChatMessageType, ChatMode, FileContent } from '../types';
import { ChatMessage } from './ChatMessage';
import { BotIcon } from './icons/Icons';

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  mode: ChatMode;
  t: any; // Translation object
  userName: string;
  onOpenPreview: (files: FileContent[], messageId: string) => void;
  previewMessageId: string | null;
  onClosePreview: () => void;
  onOpenImagePreviewModal: (url: string) => void;
  generationTimer: number | undefined;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading, mode, t, userName, onOpenPreview, previewMessageId, onClosePreview, generationTimer, onOpenImagePreviewModal }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <main ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
      {messages.map((message) => (
        <ChatMessage 
            key={message.id} 
            message={message} 
            t={t} 
            userName={userName} 
            onOpenPreview={onOpenPreview}
            previewMessageId={previewMessageId}
            onClosePreview={onClosePreview}
            onOpenImagePreviewModal={onOpenImagePreviewModal}
        />
      ))}
      {isLoading && (
        <div className="flex items-center space-x-3 pl-12 animate-pulse">
            <BotIcon />
            <div>
                <div className="font-bold text-gray-300">{t.geminiLabel}</div>
                <div className="flex items-center space-x-2 mt-1">
                    <span className="text-gray-400">
                      {mode === 'builder' ? t.thinkingMessageBuilder : t.thinkingMessageDefault}
                    </span>
                    <div className="w-2 h-2 bg-[#7A98FF] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-[#7A98FF] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-[#7A98FF] rounded-full animate-bounce"></div>
                </div>
                {mode === 'builder' && (
                    <div className="text-xs text-gray-500 mt-1">
                        {t.builderProgressMessage.replace('{seconds}', (generationTimer ?? 60).toString())}
                    </div>
                )}
            </div>
        </div>
      )}
    </main>
  );
};