
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Database, Upload, Send, Loader2, FileText, ShieldAlert, Cpu, X, File, ShieldCheck, Sparkles, Download, History } from 'lucide-react';
import { performForensicAnalysis, summarizeDataset, AnalysisInput } from '../services/geminiService';
import { generateForensicPDF } from '../services/pdfService';

interface ForensicExplorerProps {
  theme?: 'dark' | 'light';
}

const STORAGE_KEY = 'sentinel_forensic_vault';

const ForensicExplorer: React.FC<ForensicExplorerProps> = ({ theme = 'dark' }) => {
  const [textData, setTextData] = useState('');
  const [stagedFile, setStagedFile] = useState<{ name: string, base64: string, mimeType: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [wasRecovered, setWasRecovered] = useState(false);
  
  const reportContainerRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Load persistence from storage on mount/stagedFile change
  useEffect(() => {
    if (stagedFile) {
      const vault = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (vault[stagedFile.name]) {
        setReport(vault[stagedFile.name]);
        setWasRecovered(true);
        setTimeout(() => setWasRecovered(false), 5000);
      }
    }
  }, [stagedFile]);

  // Auto-scroll to Executive Summary when report changes
  useEffect(() => {
    if (report && reportContainerRef.current) {
      // Find the header element with "EXECUTIVE SUMMARY" text
      const headers = reportContainerRef.current.querySelectorAll('.report-header');
      let targetHeader: Element | null = null;
      
      headers.forEach(header => {
        if (header.textContent?.toUpperCase().includes('EXECUTIVE SUMMARY')) {
          targetHeader = header;
        }
      });

      if (targetHeader) {
        (targetHeader as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        // Fallback to top of container if specific header not found
        reportContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [report]);

  const saveToVault = (name: string, content: string) => {
    const vault = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    vault[name] = content;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
  };

  const integrityChecks = useMemo(() => {
    if (!stagedFile && !textData) {
      return ['Awaiting Input', 'Ready for Stream', 'Killchain Correlation', 'Entropy Scan'];
    }

    if (stagedFile) {
      if (stagedFile.mimeType.includes('pdf')) {
        return ['Metadata Tampering', 'Embedded Scripts', 'PDF Metadata Sanity', 'Object Stream Analysis'];
      }
      if (stagedFile.mimeType.includes('log') || stagedFile.name.endsWith('.log') || stagedFile.name.endsWith('.txt')) {
        return ['Log Tampering Indicators', 'Unusual Formatting', 'Sequence Gaps', 'Non-Human Timing'];
      }
      return ['Binary Pattern Scan', 'Entropy Analysis', 'Checksum Verification', 'Killchain Correlation'];
    }

    return ['Non-Human Timing', 'Pattern Anomaly', 'Payload Variance', 'Killchain Correlation'];
  }, [stagedFile, textData]);

  const handleRunAnalysis = async () => {
    if (!textData.trim() && !stagedFile) return;
    setIsAnalyzing(true);
    setReport(null);
    try {
      let input: string | AnalysisInput;
      if (stagedFile) {
        input = { file: { base64: stagedFile.base64, mimeType: stagedFile.mimeType } };
      } else {
        input = textData;
      }
      const result = await performForensicAnalysis(input);
      setReport(result);
      if (stagedFile) saveToVault(stagedFile.name, result);
      else saveToVault('manual_entry_' + Date.now(), result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSummarize = async () => {
    if (!textData.trim() && !stagedFile) return;
    setIsSummarizing(true);
    setReport(null);
    try {
      let input: AnalysisInput;
      if (stagedFile) {
        input = { file: { base64: stagedFile.base64, mimeType: stagedFile.mimeType } };
      } else {
        input = { text: textData };
      }
      const result = await summarizeDataset(input);
      const finalReport = `# EXECUTIVE SUMMARY\n\n${result}`;
      setReport(finalReport);
      if (stagedFile) saveToVault(stagedFile.name, finalReport);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!report) return;
    generateForensicPDF("Forensic Intelligence Report", report, stagedFile ? stagedFile.name.split('.')[0] : "MANUAL-INGEST");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        const base64 = result.split(',')[1];
        setStagedFile({
          name: file.name,
          base64: base64,
          mimeType: file.type || 'application/octet-stream'
        });
        setTextData('');
      };
      reader.readAsDataURL(file);
    }
  };

  const panelBg = theme === 'dark' ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200 shadow-xl';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-full min-h-[700px] animate-in fade-in duration-500">
      {/* Input Side */}
      <div className="flex flex-col gap-6">
        <div className={`${panelBg} border rounded-3xl p-8 flex flex-col flex-1 shadow-2xl relative overflow-hidden group`}>
          <div className="flex items-center gap-4 mb-6">
             <div className="p-3 bg-indigo-600/10 rounded-2xl border border-indigo-600/20">
               <Database className="w-6 h-6 text-indigo-400" />
             </div>
             <div>
               <h3 className="text-xl font-bold text-white">Telemetry Ingestion</h3>
               <p className="text-slate-400 text-sm italic font-mono uppercase tracking-tighter">Modular AI deep-scan protocol enabled</p>
             </div>
          </div>

          {stagedFile ? (
            <div className={`flex-1 w-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 text-center mb-6 transition-all ${theme === 'dark' ? 'bg-slate-950/80 border-indigo-500/20' : 'bg-slate-50 border-slate-200'}`}>
               <div className="p-5 bg-indigo-500/10 rounded-full mb-4 animate-pulse">
                 <FileText className="w-16 h-16 text-indigo-400" />
               </div>
               <p className="text-lg font-bold mb-2 text-white">{stagedFile.name}</p>
               <p className="text-xs text-indigo-500 font-black uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">STAGED_FOR_SCAN</p>
               <button 
                onClick={() => { setStagedFile(null); setReport(null); }}
                className="mt-6 text-xs font-black text-slate-500 hover:text-rose-500 transition-colors flex items-center gap-2 uppercase tracking-widest"
               >
                 <X className="w-3 h-3" /> CLEAR CONTAINER
               </button>
            </div>
          ) : (
            <textarea 
              className={`flex-1 w-full border rounded-2xl p-6 font-mono text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none placeholder:text-slate-500 resize-none mb-6 transition-all ${theme === 'dark' ? 'bg-slate-950/50 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800 shadow-inner'}`}
              placeholder="[SEC_AUTH_LOGS] PASTE RAW TELEMETRY OR UPLOAD PDF CONTAINER..."
              value={textData}
              onChange={(e) => setTextData(e.target.value)}
            />
          )}

          <div className="flex flex-col gap-4">
             <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 border rounded-2xl transition-all cursor-pointer group ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 shadow-sm'}`}>
                  <Upload className="w-5 h-5 group-hover:text-indigo-400 group-hover:-translate-y-1 transition-transform" />
                  <span className="text-sm font-bold uppercase tracking-widest">Ingest File</span>
                  <input type="file" className="hidden" accept=".pdf,.txt,.log,.json,.csv" onChange={handleFileUpload} />
                </label>
                <button 
                  onClick={handleSummarize}
                  disabled={isSummarizing || isAnalyzing || (!textData && !stagedFile)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-indigo-400 font-bold rounded-2xl flex items-center justify-center gap-3 border border-indigo-500/20 transition-all active:scale-95 uppercase tracking-widest"
                >
                  {isSummarizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  Summarize
                </button>
             </div>
             <button 
              onClick={handleRunAnalysis}
              disabled={isAnalyzing || isSummarizing || (!textData && !stagedFile)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/30 transition-all active:scale-95 relative overflow-hidden uppercase tracking-widest"
             >
               {isAnalyzing ? (
                 <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  ANALYZING_FLUX...
                 </>
               ) : (
                 <>
                  <Cpu className="w-5 h-5" />
                  RUN DEEP FORENSICS
                 </>
               )}
             </button>
          </div>
        </div>

        <div className={`p-6 rounded-3xl border transition-colors ${theme === 'dark' ? 'bg-indigo-600/5 border-indigo-600/10' : 'bg-indigo-50 border-indigo-100 shadow-sm'}`}>
           <h4 className={`font-black flex items-center gap-2 mb-4 text-[10px] uppercase tracking-[0.2em] ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
             <ShieldCheck className="w-4 h-4" /> Integrity Verification Protocol
           </h4>
           <div className="grid grid-cols-2 gap-3">
              {integrityChecks.map(t => (
                <div key={t} className={`text-[9px] font-mono flex items-center gap-2 px-2 py-2 rounded-lg border transition-all ${theme === 'dark' ? 'text-indigo-400/80 bg-indigo-500/5 border-indigo-500/10' : 'text-indigo-600 bg-white border-indigo-200 shadow-sm'}`}>
                  <div className={`w-1 h-1 rounded-full bg-indigo-500 ${stagedFile || textData ? 'animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'opacity-20'}`}></div>
                  {t.toUpperCase()}
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Output Side */}
      <div className={`${panelBg} border rounded-3xl overflow-hidden flex flex-col shadow-2xl relative`}>
        {wasRecovered && (
          <div className="absolute top-20 right-8 z-50 bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 animate-in slide-in-from-right-4 duration-300">
            <History className="w-3 h-3" /> Data Recovered from Vault
          </div>
        )}
        
        <div className={`p-6 border-b flex items-center justify-between ${theme === 'dark' ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold uppercase tracking-tighter text-sm text-white">FORENSIC_INTELLIGENCE_REPORT</h3>
          </div>
          <div className="flex items-center gap-2">
            {report && (
              <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
              >
                <Download className="w-3 h-3" /> Export PDF
              </button>
            )}
            {report && <span className="text-[9px] font-black text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest">AI_GENERATED</span>}
          </div>
        </div>

        <div 
          ref={reportContainerRef}
          className={`flex-1 overflow-y-auto p-8 custom-scrollbar ${theme === 'dark' ? 'bg-grid-slate-900/[0.05]' : 'bg-grid-slate-200/[0.2]'}`}
        >
          {report ? (
             <div className="space-y-6">
                {report.split('\n').map((line, i) => (
                  <div 
                    key={i} 
                    className={line.startsWith('#') 
                      ? `report-header font-black text-xs border-b pb-2 mt-8 mb-4 flex items-center gap-2 uppercase tracking-widest ${theme === 'dark' ? 'text-indigo-400 border-slate-800' : 'text-indigo-600 border-slate-100'}` 
                      : `text-xs font-mono leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`
                    }
                  >
                    {line.startsWith('#') && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>}
                    {line.replace(/^#+\s*/, '')}
                  </div>
                ))}
             </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
               <Cpu className="w-16 h-16 mb-4 animate-spin-slow text-indigo-500" />
               <p className="font-mono text-lg font-bold text-white">AWAITING_INPUT_STREAM</p>
               <p className="font-mono text-[10px] uppercase tracking-widest mt-2 text-slate-400">Initialize deep scan or summary to generate AI diagnostics</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForensicExplorer;
