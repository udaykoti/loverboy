
import React, { useState } from 'react';
import { Upload, Database, Loader2, CheckCircle, ShieldAlert, FileText, Send, X, File } from 'lucide-react';
import { performForensicAnalysis, AnalysisInput } from '../services/geminiService';

const DataUploader: React.FC = () => {
  const [textData, setTextData] = useState('');
  const [stagedFile, setStagedFile] = useState<{ name: string, base64: string, mimeType: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async () => {
    if (!textData.trim() && !stagedFile) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      let input: string | AnalysisInput;
      
      if (stagedFile) {
        input = {
          file: {
            base64: stagedFile.base64,
            mimeType: stagedFile.mimeType
          }
        };
      } else {
        input = textData;
      }

      const result = await performForensicAnalysis(input);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.message || 'An error occurred during AI analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        // Strip prefix for base64 if it's a PDF
        const base64 = result.split(',')[1];
        setStagedFile({
          name: file.name,
          base64: base64,
          mimeType: file.type || 'application/pdf'
        });
        setTextData(''); // Clear text if file is uploaded
      };
      reader.readAsDataURL(file);
    }
  };

  const clearStaged = () => {
    setStagedFile(null);
    setTextData('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in zoom-in-95 duration-500">
      <div className="space-y-6">
        <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-3xl backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
              <Database className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Ingest Security Dataset</h3>
              <p className="text-slate-400 text-sm">Upload forensic evidence, PDFs, or raw audit logs.</p>
            </div>
          </div>

          <div className="space-y-4">
            {stagedFile ? (
              <div className="w-full h-64 bg-slate-950/80 border-2 border-dashed border-amber-500/30 rounded-2xl flex flex-col items-center justify-center p-6 text-center animate-in fade-in scale-95 duration-300">
                <div className="p-4 bg-amber-500/10 rounded-full mb-4">
                  <FileText className="w-12 h-12 text-amber-500" />
                </div>
                <p className="text-white font-bold mb-1">{stagedFile.name}</p>
                <p className="text-xs text-slate-500 uppercase tracking-widest">{stagedFile.mimeType} • READY FOR SCAN</p>
                <button 
                  onClick={clearStaged}
                  className="mt-6 flex items-center gap-2 text-xs font-bold text-rose-500 hover:text-rose-400 transition-colors"
                >
                  <X className="w-3 h-3" /> DISCARD CONTAINER
                </button>
              </div>
            ) : (
              <textarea
                className="w-full h-64 bg-slate-950/50 border border-slate-800 rounded-2xl p-6 text-sm mono text-slate-300 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition-all placeholder:text-slate-600"
                placeholder="PASTE LOG DATA HERE OR UPLOAD A PDF/LOG FILE BELOW..."
                value={textData}
                onChange={(e) => setTextData(e.target.value)}
              />
            )}
            
            <div className="flex flex-col sm:flex-row gap-4">
              <label className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-slate-800/50 hover:bg-slate-800 border-2 border-dashed border-slate-700 rounded-2xl text-slate-300 transition-all cursor-pointer group">
                <Upload className="w-5 h-5 group-hover:text-amber-500 transition-transform group-hover:-translate-y-1" />
                <span className="font-bold text-sm">Upload Evidence</span>
                <input type="file" className="hidden" accept=".pdf,.txt,.log,.json,.csv" onChange={handleFileUpload} />
              </label>
              
              <button
                onClick={handleAnalysis}
                disabled={isAnalyzing || (!textData && !stagedFile)}
                className="flex-[2] flex items-center justify-center gap-3 px-8 py-4 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-2xl shadow-xl shadow-amber-900/10 transition-all active:scale-95 group overflow-hidden relative"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="animate-pulse">DECRYPTING & SCANNING...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    Execute Deep Scan
                  </>
                )}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl shadow-lg">
          <h4 className="font-bold text-white flex items-center gap-2 mb-4">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            Active Detection Models
          </h4>
          <div className="grid grid-cols-2 gap-4">
            {['Exfiltration Spikes', 'PDF Metadata Drift', 'IP Geo-Anomalies', 'Credential Stuffing', 'AI Prompt Injection', 'Chunked Transfers'].map(p => (
              <div key={p} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800 hover:border-amber-500/30 transition-colors">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                {p.toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="min-h-[500px]">
        {analysisResult ? (
          <div className="h-full flex flex-col bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500 shadow-2xl">
            <div className="p-6 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                Analysis Insight
              </h3>
              <div className="flex items-center gap-2 px-3 py-1 bg-rose-500/10 text-rose-500 rounded-full text-xs font-bold border border-rose-500/20 animate-pulse">
                THREAT DETECTED
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="bg-slate-950/80 p-8 rounded-3xl border border-slate-800/50 shadow-inner">
                {analysisResult.split('\n').map((line, i) => (
                   <p key={i} className={`mb-3 leading-relaxed ${line.startsWith('#') ? 'text-indigo-400 font-black text-sm border-b border-slate-800 pb-2 mt-6 mb-4 flex items-center gap-2 uppercase tracking-widest' : 'text-slate-300 text-xs'}`}>
                    {line.startsWith('#') && <div className="w-1 h-4 bg-indigo-500 rounded-full"></div>}
                    {line.replace(/^#+\s*/, '')}
                   </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-900/20 border-2 border-dashed border-slate-800 rounded-3xl opacity-50 relative group">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-700 ${isAnalyzing ? 'bg-amber-500/20 scale-125' : 'bg-slate-800'}`}>
              <Loader2 className={`w-10 h-10 ${isAnalyzing ? 'text-amber-500 animate-spin' : 'text-slate-600'}`} />
            </div>
            <h3 className="text-2xl font-bold text-slate-400 mb-2">{isAnalyzing ? 'Quantum Analysis in Progress' : 'Awaiting Data Submission'}</h3>
            <p className="text-slate-500 max-w-xs text-sm">{isAnalyzing ? 'Gemini is processing multimodal telemetry for advanced kill-chain signals...' : 'Upload a PDF dataset to generate high-fidelity AI diagnostics and threat maps.'}</p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 flex items-center gap-3 animate-in shake duration-500">
            <ShieldAlert className="w-5 h-5" />
            <p className="text-sm font-bold uppercase tracking-tighter">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataUploader;
