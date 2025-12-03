import React, { useState } from 'react';
import Dropzone from './components/Dropzone';
import QRCard from './components/QRCard';
import { uploadFile } from './services/uploadService';
import { analyzeFileContent } from './services/geminiService';
import { UploadStatus, AIAnalysisResult } from './types';
import { QrCode, Loader2, RotateCcw, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadStatus>(UploadStatus.IDLE);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isTextBased = (file: File) => {
    const name = file.name.toLowerCase();
    const type = file.type;
    return (
      type.startsWith('text/') || 
      type === 'application/json' ||
      name.endsWith('.md') ||
      name.endsWith('.ts') ||
      name.endsWith('.js') ||
      name.endsWith('.py') ||
      name.endsWith('.txt') ||
      name.endsWith('.csv') ||
      name.endsWith('.html') ||
      name.endsWith('.css')
    );
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus(UploadStatus.UPLOADING);
    setErrorMessage(null);
    setAiResult(null);
    setAiLoading(false);

    // 1. Upload File
    const response = await uploadFile(selectedFile);

    if (response.success && response.link) {
      setQrUrl(response.link);
      setStatus(UploadStatus.SUCCESS); // Show QR Code IMMEDIATELY

      // 2. Trigger Gemini Analysis in BACKGROUND (don't block UI)
      if (isTextBased(selectedFile)) {
         setAiLoading(true);
         analyzeFileContent(selectedFile)
            .then((result) => {
              if (result) setAiResult(result);
            })
            .catch((e) => console.warn("AI Analysis failed silently", e))
            .finally(() => setAiLoading(false));
      }
      
    } else {
      setErrorMessage(response.message || 'Upload failed');
      setStatus(UploadStatus.ERROR);
    }
  };

  const handleReset = () => {
    setFile(null);
    setStatus(UploadStatus.IDLE);
    setQrUrl('');
    setAiResult(null);
    setAiLoading(false);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center bg-fixed bg-no-repeat">
      <div className="min-h-screen bg-slate-900/90 backdrop-blur-sm flex flex-col">
        
        {/* Header */}
        <header className="py-6 px-4 border-b border-white/5">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-500 p-2 rounded-lg text-white">
                <QrCode size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">QuickShare QR</h1>
                <p className="text-xs text-indigo-300">Share files instantly</p>
              </div>
            </div>
            {status === UploadStatus.SUCCESS && (
               <button 
                onClick={handleReset}
                className="text-slate-400 hover:text-white transition flex items-center gap-2 text-sm"
               >
                 <RotateCcw size={16} />
                 New Upload
               </button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-4xl mx-auto grid grid-cols-1 gap-12 items-center">
            
            {status === UploadStatus.IDLE || status === UploadStatus.ERROR ? (
              <div className="space-y-8 animate-fade-in-up">
                 <div className="text-center space-y-4 mb-8">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-indigo-200 pb-2">
                      Any File to QR Code.
                    </h2>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
                      Upload documents (PDF, EPUB, TXT) or images. We'll generate a secure, temporary download link and a QR code instantly.
                    </p>
                    <div className="flex items-center justify-center gap-2 text-xs text-slate-500 mt-2">
                        <ShieldCheck size={14} className="text-emerald-500" />
                        <span>Powered by Gemini AI for smart summaries</span>
                    </div>
                 </div>
                 
                 <Dropzone onFileSelect={handleFileSelect} disabled={status === UploadStatus.UPLOADING} />
                 
                 {status === UploadStatus.ERROR && (
                   <div className="text-center p-4 bg-red-500/10 rounded-xl border border-red-500/20 max-w-md mx-auto">
                      <p className="text-red-300 mb-2">{errorMessage}</p>
                      <button onClick={handleReset} className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4 font-semibold">
                        Try again
                      </button>
                   </div>
                 )}
              </div>
            ) : null}

            {status === UploadStatus.UPLOADING && (
              <div className="flex flex-col items-center justify-center space-y-6 animate-fade-in">
                <Loader2 size={48} className="text-indigo-500 animate-spin" />
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-white">Uploading {file?.name}...</h3>
                  <p className="text-slate-400 mt-1">Encrypting and creating secure link</p>
                </div>
              </div>
            )}

            {(status === UploadStatus.SUCCESS) && (
              <div className="flex flex-col items-center justify-center w-full">
                <QRCard 
                  url={qrUrl} 
                  file={file!} 
                  aiResult={aiResult} 
                  loadingAI={aiLoading} 
                />
              </div>
            )}

          </div>
        </main>

        <footer className="py-6 text-center text-slate-600 text-sm border-t border-white/5">
          <p>© {new Date().getFullYear()} QuickShare. Files expire automatically after 24 hours.</p>
        </footer>

      </div>
    </div>
  );
};

export default App;