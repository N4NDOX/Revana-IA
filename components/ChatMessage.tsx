
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import JSZip from 'jszip';
import type { ChatMessage as ChatMessageType, FileContent } from '../types';
import { CodeOutput } from './CodeOutput';
import { UserIcon, BotIcon, ClipboardIcon, CheckIcon, EyeIcon, CloseIcon, DownloadIcon, LoadingSpinnerIcon, ExpandIcon } from './icons/Icons';

interface ChatMessageProps {
  message: ChatMessageType;
  t: any; // Translation object
  userName: string;
  onOpenPreview: (files: FileContent[], messageId: string) => void;
  previewMessageId: string | null;
  onClosePreview: () => void;
  onOpenImagePreviewModal: (url: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, t, userName, onOpenPreview, previewMessageId, onClosePreview, onOpenImagePreviewModal }) => {
  const { id, role, content, files, timestamp, imagePreviewUrl } = message;
  const isBot = role === 'bot';
  const [isCopied, setIsCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  
  const handleExportZip = async () => {
    if (!files || files.length === 0) return;
    setIsZipping(true);
    try {
        const zip = new JSZip();
        files.forEach(file => {
            zip.file(file.filePath, file.fileContent);
        });
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'website.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Failed to create zip file:", error);
    } finally {
        setIsZipping(false);
    }
  };

  const isPreviewingThisMessage = previewMessageId === id;

  return (
    <div className={`flex items-start space-x-3 ${isBot ? '' : 'justify-end'}`}>
      {isBot && <BotIcon />}
      <div className={`max-w-2xl w-full min-w-0 ${isBot ? '' : 'flex justify-end'}`}>
        <div className="w-full">
            <div className={`font-bold text-gray-300 mb-1 ${isBot ? '' : 'text-right'}`}>{isBot ? t.geminiLabel : userName}</div>
            <div className={`p-4 rounded-lg overflow-hidden ${isBot ? 'bg-[#101010]' : 'bg-[#202020]'}`}>
                {imagePreviewUrl && (
                  <div className="mb-2 relative group w-fit">
                    <img src={imagePreviewUrl} alt="User attachment" className="max-w-xs max-h-48 rounded-lg object-contain"/>
                    <div className="absolute top-2 right-2 flex items-center space-x-2 bg-black/60 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button onClick={() => onOpenImagePreviewModal(imagePreviewUrl)} className="text-white hover:text-gray-300" title={t.viewImageButtonLabel}>
                            <ExpandIcon className="w-5 h-5" />
                        </button>
                        <a href={imagePreviewUrl} download="attachment.png" className="text-white hover:text-gray-300" title={t.downloadImageButtonLabel}>
                            <DownloadIcon className="w-5 h-5" />
                        </a>
                    </div>
                  </div>
                )}
                {content && (
                    <div className="prose prose-invert prose-sm max-w-none text-gray-200 break-words">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                    </div>
                )}
                {files && files.length > 0 && (
                    <>
                        <div className="mt-4 flex items-center flex-wrap gap-2">
                             <button 
                                onClick={() => onOpenPreview(files, id)} 
                                className="flex items-center space-x-1.5 text-xs text-white bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] shadow-[0_1px_8px_rgba(0,162,255,0.4)] hover:shadow-[0_1px_12px_rgba(0,162,255,0.6)] transition-all px-3 py-1.5 rounded-md font-semibold disabled:bg-none disabled:bg-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                                aria-label={t.previewButtonLabel}
                                disabled={isPreviewingThisMessage}
                            >
                                <EyeIcon />
                                <span>{t.previewButtonLabel}</span>
                            </button>
                             {isPreviewingThisMessage && (
                                <button
                                    onClick={onClosePreview}
                                    className="flex items-center space-x-1.5 text-xs text-white bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] shadow-[0_1px_8px_rgba(0,162,255,0.4)] hover:shadow-[0_1px_12px_rgba(0,162,255,0.6)] transition-all px-3 py-1.5 rounded-md font-semibold"
                                    aria-label={t.closePreviewChatButtonLabel}
                                >
                                    <CloseIcon className="w-4 h-4" />
                                    <span>{t.closePreviewChatButtonLabel}</span>
                                </button>
                            )}
                            <button
                                onClick={handleExportZip}
                                className="flex items-center space-x-1.5 text-xs text-white bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] shadow-[0_1px_8px_rgba(0,162,255,0.4)] hover:shadow-[0_1px_12px_rgba(0,162,255,0.6)] transition-all px-3 py-1.5 rounded-md font-semibold disabled:bg-none disabled:bg-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-wait"
                                aria-label={t.exportAsZipAriaLabel}
                                disabled={isZipping}
                            >
                                {isZipping ? <LoadingSpinnerIcon className="h-4 w-4" /> : <DownloadIcon />}
                                <span>{isZipping ? t.zippingLabel : t.exportAsZipLabel}</span>
                            </button>
                        </div>
                        <CodeOutput files={files} t={t} />
                    </>
                )}
            </div>
            <div className={`mt-2 flex items-center ${isBot ? 'justify-start' : 'justify-end'}`}>
                {timestamp && <span className="text-xs text-gray-500 mr-3">{timestamp}</span>}
                {content && (!files || files.length === 0) && (
                    <button 
                        onClick={handleCopy} 
                        className={`flex items-center space-x-1.5 text-xs text-gray-400 transition-colors ${isCopied ? '' : 'hover:text-[#7A98FF]'}`}
                        aria-label={t.copyAriaLabel}
                        disabled={isCopied}
                    >
                        {isCopied ? <CheckIcon /> : <ClipboardIcon />}
                        <span>{isCopied ? t.copiedLabel : t.copyLabel}</span>
                    </button>
                )}
            </div>
        </div>
      </div>
      {!isBot && <UserIcon />}
    </div>
  );
};
