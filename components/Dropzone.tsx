import React, { useCallback, useState } from 'react';
import { UploadCloud, File, AlertCircle } from 'lucide-react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      // Limit to 100MB for the demo service
      if (file.size > 100 * 1024 * 1024) {
        setError("File is too large (Max 100MB)");
        return;
      }
      onFileSelect(file);
    }
  }, [disabled, onFileSelect]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
       const file = e.target.files[0];
       if (file.size > 100 * 1024 * 1024) {
        setError("File is too large (Max 100MB)");
        return;
      }
      onFileSelect(file);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 transition-all duration-300 ease-out
          flex flex-col items-center justify-center text-center cursor-pointer overflow-hidden
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]' 
            : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50 bg-slate-900/50'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
        `}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          onChange={handleInputChange}
          disabled={disabled}
        />
        
        <div className="z-10 flex flex-col items-center space-y-4">
          <div className={`p-4 rounded-full ${isDragging ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-indigo-400'}`}>
            <UploadCloud size={32} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-200">
              {isDragging ? 'Drop it like it\'s hot' : 'Click to upload or drag & drop'}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Any format (PDF, JPG, EPUB, TXT) up to 100MB
            </p>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm animate-fade-in">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default Dropzone;