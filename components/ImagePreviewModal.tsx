
import React from 'react';
import { CloseIcon } from './icons/Icons';

interface ImagePreviewModalProps {
  imageUrl: string;
  onClose: () => void;
  t: any; // for accessibility labels
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ imageUrl, onClose, t }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-preview-title"
    >
      <div 
        className="relative max-w-[80vw] max-h-[80vh] bg-black p-2 rounded-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image container
      >
        <h2 id="image-preview-title" className="sr-only">Image Preview</h2>
        <button 
          onClick={onClose} 
          className="absolute -top-3 -right-3 bg-gray-800 border border-gray-600 rounded-full text-white p-1 hover:bg-gray-700 transition-colors z-10"
          aria-label={t.closePreviewButtonLabel}
        >
          <CloseIcon className="w-5 h-5" />
        </button>
        <img 
          src={imageUrl} 
          alt="Full size preview" 
          className="max-w-full max-h-full object-contain rounded-md" 
          style={{ maxHeight: '80vh', maxWidth: '80vw' }}
        />
      </div>
    </div>
  );
};
