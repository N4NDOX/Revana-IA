
import React, { useState } from 'react';
import type { FileContent } from '../types';
import { FileIcon, ClipboardIcon, CheckIcon, DownloadIcon } from './icons/Icons';

interface CodeOutputProps {
  files: FileContent[];
  t: any; // Translation object
}

export const CodeOutput: React.FC<CodeOutputProps> = ({ files, t }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const handleCopy = (content: string, filePath: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(filePath);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const handleDownload = (content: string, filePath: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filePath;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!files || files.length === 0) {
    return null;
  }

  const activeFile = files[activeTab];

  return (
    <div className="w-full mt-4 border border-gray-700 rounded-lg bg-gray-950 overflow-hidden">
      <div className="border-b border-gray-700 bg-gray-800">
        <div className="flex overflow-x-auto">
          {files.map((file, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`px-4 py-2 text-sm font-medium flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === index
                  ? 'border-[#7A98FF] text-[#c0b4ff] bg-gray-900'
                  : 'border-transparent text-gray-400 hover:bg-gray-700'
              }`}
            >
              <FileIcon />
              <span>{file.filePath}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="relative">
        <pre className="p-4 text-sm overflow-x-auto max-h-96">
          <code className="language-javascript font-mono">{activeFile.fileContent}</code>
        </pre>
      </div>
       <div className="flex justify-end space-x-2 p-2 bg-gray-800/50 border-t border-gray-700">
            <button
              onClick={() => handleDownload(activeFile.fileContent, activeFile.filePath)}
              className="p-1.5 bg-gray-700 rounded-md text-gray-300 hover:bg-gray-600 hover:text-white transition-colors flex items-center space-x-1"
              aria-label={t.downloadAriaLabel}
              title={t.downloadAriaLabel}
            >
              <DownloadIcon />
            </button>
            <button
              onClick={() => handleCopy(activeFile.fileContent, activeFile.filePath)}
              className="p-1.5 bg-gray-700 rounded-md text-gray-300 hover:bg-gray-600 hover:text-[#7A98FF] transition-colors flex items-center space-x-1"
              aria-label={t.copyAriaLabel}
              title={t.copyAriaLabel}
            >
              {copiedFile === activeFile.filePath ? <CheckIcon /> : <ClipboardIcon />}
            </button>
        </div>
    </div>
  );
};
