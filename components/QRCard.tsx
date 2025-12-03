import React from 'react';
import QRCode from 'react-qr-code';
import { Download, Copy, ExternalLink, Sparkles, FileText, Check } from 'lucide-react';
import { AIAnalysisResult } from '../types';

interface QRCardProps {
  url: string;
  file: File;
  aiResult: AIAnalysisResult | null;
  loadingAI: boolean;
}

const QRCard: React.FC<QRCardProps> = ({ url, file, aiResult, loadingAI }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    const svg = document.getElementById("qrcode-svg");
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `quickshare-${file.name}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up">
      {/* Header / Preview */}
      <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-8 flex flex-col items-center justify-center relative">
        <div className="bg-white p-4 rounded-2xl shadow-lg transform transition hover:scale-105 duration-300">
           <QRCode 
            id="qrcode-svg"
            value={url} 
            size={180} 
            level="M" 
            fgColor="#1e293b"
          />
        </div>
        <div className="absolute top-4 right-4">
          <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
            {file.name.split('.').pop()?.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        
        {/* AI Analysis Section - Only show if loading or has result */}
        {(loadingAI || aiResult) && (
          <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className={`w-4 h-4 ${loadingAI ? 'text-indigo-400 animate-pulse' : 'text-indigo-400'}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {loadingAI ? 'Gemini is analyzing...' : 'Gemini Insight'}
              </span>
            </div>
            
            {loadingAI ? (
               <div className="space-y-2">
                 <div className="h-4 bg-slate-700 rounded animate-pulse w-3/4"></div>
                 <div className="h-3 bg-slate-700/50 rounded animate-pulse w-full"></div>
               </div>
            ) : (
              <div>
                <h3 className="text-lg font-bold text-slate-200 leading-tight mb-1">{aiResult?.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{aiResult?.summary}</p>
              </div>
            )}
          </div>
        )}
        
        {/* Default File Info if no AI */}
        {(!loadingAI && !aiResult) && (
             <div className="text-center">
                <h3 className="text-lg font-bold text-slate-200 truncate px-4">{file.name}</h3>
                <p className="text-sm text-slate-400 mt-1">Ready to download</p>
             </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition font-medium text-sm group"
          >
            {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} className="group-hover:text-white" />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
          
          <button 
            onClick={handleDownloadQR}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition font-medium text-sm group"
          >
            <Download size={18} className="group-hover:text-white" />
            Save QR
          </button>
        </div>

        <div className="pt-2 text-center">
            <a 
              href={url} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition"
            >
              Test Link <ExternalLink size={10} />
            </a>
        </div>
      </div>
    </div>
  );
};

export default QRCard;