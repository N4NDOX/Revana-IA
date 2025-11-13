
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMode, ChatMessage as ChatMessageType } from '../types';
import { LoadingSpinnerIcon, PowerOffIcon, SendIcon, StopIcon, AttachIcon, CloseIcon } from './icons/Icons';

interface ChatInputProps {
  onSendMessage: (input: string, image?: File | null) => void;
  isLoading: boolean;
  onStop: () => void;
  t: any; // Translation object
  mode: ChatMode;
  messages: ChatMessageType[];
  isWebsiteGenerated: boolean;
  onRestartChat: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, onStop, t, mode, messages, isWebsiteGenerated, onRestartChat }) => {
  const [input, setInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        // In a real app, you might show a more graceful error message.
        alert('Please select an image file.'); 
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleSend = () => {
    if (input.trim() || imageFile) {
      onSendMessage(input.trim(), imageFile);
      setInput('');
      handleRemoveImage();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);
  
  const placeholder = t.inputPlaceholder;
    
  const showRestartButton = !isLoading && (
    (mode === 'builder' && isWebsiteGenerated) ||
    ((mode === 'standard' || mode === 'fast') && messages.length > 1)
  );

  return (
    <footer className="p-4 bg-black border-t border-[#171717]">
      <div className="max-w-4xl mx-auto">
        <div className="relative flex items-center bg-[#171717] rounded-lg border border-[#222222] focus-within:border-[#7A98FF] transition-colors min-h-[52px] pl-3 pr-2">
          {!imagePreview ? (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-400 hover:text-white transition-colors rounded-full flex-shrink-0"
              title={t.attachImageButton}
              aria-label={t.attachImageButton}
            >
              <AttachIcon />
            </button>
          ) : (
            <div className="relative group flex-shrink-0">
              <img src={imagePreview} alt="Image preview" className="w-9 h-9 object-cover rounded-md" />
              <button
                onClick={handleRemoveImage}
                className="absolute -top-1.5 -right-1.5 bg-gray-800 border border-gray-600 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                aria-label="Remove image"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            className="hidden"
            accept="image/*"
          />
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent resize-none focus:outline-none text-gray-200 placeholder-gray-500 max-h-48 overflow-y-auto px-3 py-3"
            rows={1}
          />
          <div className="flex items-center space-x-2">
             {isLoading ? (
                <>
                    <button 
                        onClick={onStop} 
                        className="p-2 rounded-full text-white bg-red-600 hover:bg-red-700 shadow-[0_1px_8px_rgba(239,68,68,0.4)] hover:shadow-[0_1px_12px_rgba(239,68,68,0.6)] transition-all focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[#171717] flex items-center justify-center h-9 w-9"
                        title={t.stopButton}
                    >
                        <StopIcon />
                    </button>
                    <div className="p-2 rounded-full bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] text-white flex items-center justify-center h-9 w-9">
                      <LoadingSpinnerIcon />
                    </div>
                </>
            ) : (
                <>
                    {showRestartButton && (
                      <button 
                        onClick={onRestartChat} 
                        className="p-2 rounded-full text-gray-300 bg-gray-600 hover:bg-gray-500 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:ring-offset-[#171717] h-9 w-9 flex items-center justify-center"
                        title={t.restartChatButton}
                      >
                        <PowerOffIcon />
                      </button>
                    )}
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() && !imageFile}
                      className="p-2 rounded-full bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] text-white shadow-[0_1px_8px_rgba(0,162,255,0.4)] hover:shadow-[0_1px_12px_rgba(0,162,255,0.6)] disabled:bg-none disabled:bg-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#7A98FF] focus:ring-offset-2 focus:ring-offset-[#171717] flex items-center justify-center h-9 w-9"
                      aria-label="Send message"
                    >
                      <SendIcon />
                    </button>
                </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
