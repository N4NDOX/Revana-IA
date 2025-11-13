
import React from 'react';
import { CloseIcon } from './icons/Icons';

interface PreviewPanelProps {
  htmlContent: string;
  onClose: () => void;
  t: any; // Translation object
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({ htmlContent, onClose, t }) => {
  return (
    <div className="w-full h-full flex flex-col bg-[#030712]">
      <header className="flex items-center justify-between p-4 bg-[#1F2937] border-b border-gray-700 flex-shrink-0 md:hidden">
        <h2 className="font-bold text-lg text-white">{t.livePreviewTitle}</h2>
        <button onClick={onClose} className="p-2 text-white bg-gradient-to-b from-[#4f2bff] to-[#00a2ff] rounded-full shadow-[0_1px_8px_rgba(0,162,255,0.4)] hover:shadow-[0_1px_12px_rgba(0,162,255,0.6)] transition-all" aria-label={t.closePreviewButtonLabel}>
          <CloseIcon />
        </button>
      </header>
      <div className="flex-1 bg-[#040404] p-0 md:p-4 rounded-b-lg md:rounded-lg">
        <iframe
          srcDoc={htmlContent}
          title="Website Preview"
          sandbox="allow-scripts allow-same-origin"
          className="w-full h-full border-2 border-gray-500 rounded-lg shadow-2xl shadow-black/50 bg-white"
        />
      </div>
    </div>
  );
};
