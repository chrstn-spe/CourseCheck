
import React, { useState, useEffect } from 'react';
import { analyzeContent, ContentPayload } from '../services/geminiService';
import { QAReport, RecommendationStatus, Checklist } from '../types';
import KnowledgeBase from './KnowledgeBase';

const LOADING_STEPS = [
  "Parsing Source Content...",
  "Analyzing Developed HTML...",
  "Cross-referencing with Knowledge Base...",
  "Evaluating Pedagogical Alignment...",
  "Checking Accessibility Standards...",
  "Generating Correction Path...",
  "Finalizing Audit Report..."
];

interface QAAnalyzerProps {
  onReportGenerated: (report: QAReport) => void;
  checklists: Checklist[];
  onUpdateChecklists: (checklists: Checklist[]) => void;
}

const QAAnalyzer: React.FC<QAAnalyzerProps> = ({ onReportGenerated, checklists, onUpdateChecklists }) => {
  const [sourceData, setSourceData] = useState<ContentPayload>({ text: '' });
  const [developedData, setDevelopedData] = useState<ContentPayload>({ text: '' });
  const [selectedChecklistIds, setSelectedChecklistIds] = useState<string[]>([checklists[0]?.id || '']);
  const [customGuidelines, setCustomGuidelines] = useState(checklists[0]?.content || '');
  const [moduleName, setModuleName] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<QAReport | null>(null);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [showKnowledgeBase, setShowKnowledgeBase] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % LOADING_STEPS.length);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const [developedFileName, setDevelopedFileName] = useState<string | null>(null);
  const [auditMode, setAuditMode] = useState<'comparison' | 'direct'>('comparison');

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSourceFileName(file.name);
    if (file.type === 'application/pdf') {
      const base64 = await fileToBase64(file);
      setSourceData({ file: { mimeType: 'application/pdf', data: base64 } });
    } else {
      const text = await file.text();
      setSourceData({ text });
    }
  };

  const handleDevelopedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDevelopedFileName(file.name);
    const text = await file.text();
    setDevelopedData({ text });
  };

  const toggleChecklist = (id: string) => {
    setSelectedChecklistIds(prev => {
      const newIds = prev.includes(id) 
        ? prev.filter(i => i !== id) 
        : [...prev, id];
      
      // Update guidelines based on all selected checklists
      const combinedContent = checklists
        .filter(c => newIds.includes(c.id))
        .map(c => `### ${c.name.toUpperCase()} ###\n${c.content}`)
        .join('\n\n');
      
      setCustomGuidelines(combinedContent);
      return newIds;
    });
  };

  const runAnalysis = async () => {
    const hasSource = !!(sourceData.text || sourceData.file);
    const hasDeveloped = !!(developedData.text || developedData.file);

    if (auditMode === 'comparison' && (!hasSource || !hasDeveloped)) {
      alert("Please provide both Source and Developed content for Comparison Audit.");
      return;
    }

    if (auditMode === 'direct' && !hasDeveloped) {
      alert("Please provide Developed content for Direct Audit.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeContent(
        auditMode === 'comparison' ? sourceData : { text: '' }, 
        developedData, 
        customGuidelines, 
        images, 
        moduleName || "Untitled Module"
      );
      setReport(result);
      onReportGenerated(result);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    const base = "px-2 py-0.5 rounded text-[10px] font-bold uppercase";
    switch (severity) {
      case 'Critical': return `${base} bg-red-100 text-red-700 border border-red-200`;
      case 'High': return `${base} bg-orange-100 text-orange-700 border border-orange-200`;
      case 'Medium': return `${base} bg-amber-100 text-amber-700 border border-amber-200`;
      default: return `${base} bg-blue-100 text-blue-700 border border-blue-200`;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in slide-in-from-bottom-4 duration-500">
      {!report ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-900">ID QA Audit Interface</h3>
              <div className="flex items-center gap-4 mt-2">
                <button 
                  onClick={() => setAuditMode('comparison')}
                  className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full transition-all ${auditMode === 'comparison' ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                >
                  Comparison Audit
                </button>
                <button 
                  onClick={() => setAuditMode('direct')}
                  className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full transition-all ${auditMode === 'direct' ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                >
                  Direct Content Audit
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  setShowKnowledgeBase(!showKnowledgeBase);
                  if (!showKnowledgeBase) setShowGuidelines(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-bold transition-all ${showKnowledgeBase ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                Manage Knowledge Base
              </button>
              <button 
                onClick={() => {
                  setShowGuidelines(!showGuidelines);
                  if (!showGuidelines) setShowKnowledgeBase(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-bold transition-all ${showGuidelines ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                QA Standards Engine
              </button>
            </div>
          </div>

          {showKnowledgeBase && (
            <div className="p-8 bg-slate-50 border-b border-slate-200 animate-in slide-in-from-top-2">
              <KnowledgeBase checklists={checklists} onUpdateChecklists={onUpdateChecklists} />
            </div>
          )}

          {showGuidelines && (
            <div className="p-8 bg-slate-50 border-b border-slate-200 animate-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-4">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400">Select Standards (Multiple Selection Enabled)</label>
              </div>
              <div className="mb-6 flex flex-wrap gap-3">
                {checklists.map(c => (
                  <button 
                    key={c.id} 
                    onClick={() => toggleChecklist(c.id)}
                    className={`flex-shrink-0 px-4 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      selectedChecklistIds.includes(c.id) 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500 ring-offset-2' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {selectedChecklistIds.includes(c.id) && (
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {c.name}
                  </button>
                ))}
              </div>
              
              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Active Guidelines (Editable)</label>
                <textarea 
                  rows={8}
                  value={customGuidelines}
                  onChange={(e) => setCustomGuidelines(e.target.value)}
                  placeholder="Paste specific rules for media naming, bullet punctuation, and heading hierarchy..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm leading-relaxed shadow-inner font-mono bg-white"
                />
              </div>
            </div>
          )}
          
          <div className="p-8 space-y-6">
            <div className={`grid grid-cols-1 ${auditMode === 'comparison' ? 'md:grid-cols-2' : ''} gap-8`}>
              {auditMode === 'comparison' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-tight">1. SOURCE (Learner Guide PDF)</label>
                    {sourceFileName && <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">📎 {sourceFileName}</span>}
                  </div>
                  <div className="relative group">
                    <textarea 
                      rows={10}
                      value={sourceData.text || ''}
                      onChange={(e) => setSourceData({ text: e.target.value })}
                      placeholder="Paste text or upload PDF guide..."
                      className={`w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono text-xs leading-relaxed transition-all ${sourceData.file ? 'bg-slate-50' : 'bg-white'}`}
                      disabled={!!sourceData.file}
                    />
                    <div className="absolute bottom-4 right-4 flex gap-2">
                      <label className="cursor-pointer bg-white hover:bg-slate-50 p-2 rounded-lg border border-slate-200 shadow-sm transition-colors">
                        <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        <input type="file" accept="application/pdf,text/plain" onChange={handleSourceUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-tight">
                    {auditMode === 'comparison' ? '2. DEVELOPED (Toolbox HTML)' : 'DEVELOPED CONTENT (Toolbox HTML)'}
                  </label>
                  {developedFileName && <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100">📎 {developedFileName}</span>}
                </div>
                <div className="relative group">
                  <textarea 
                    rows={10}
                    value={developedData.text || ''}
                    onChange={(e) => setDevelopedData({ text: e.target.value })}
                    placeholder="Paste HTML source or upload preview file..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono text-xs leading-relaxed bg-white transition-all"
                  />
                  <div className="absolute bottom-4 right-4">
                    <label className="cursor-pointer bg-white hover:bg-slate-50 p-2 rounded-lg border border-slate-200 shadow-sm transition-colors block">
                      <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      <input type="file" accept="text/html,.html" onChange={handleDevelopedUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className={`w-full py-5 rounded-2xl font-black text-white uppercase tracking-widest transition-all flex flex-col items-center justify-center gap-2 shadow-xl ${
                isAnalyzing ? 'bg-slate-400 cursor-wait' : 'bg-slate-900 hover:bg-black active:scale-[0.98]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <div className="flex items-center gap-3">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span className="animate-pulse">Auditing in Progress...</span>
                  </div>
                  <div className="text-[10px] font-bold text-white/70 tracking-widest uppercase">
                    {LOADING_STEPS[loadingStep]}
                  </div>
                </>
              ) : "Run Compliance Audit"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700 print:[color-adjust:exact]">
           {/* Report Header */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden gap-8">
            <div className="relative z-10 flex-1">
              <button onClick={() => setReport(null)} className="text-xs font-bold text-blue-600 mb-3 uppercase hover:underline flex items-center gap-2 group print:hidden">
                <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                Return to Configurator
              </button>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Audit Result: {report.moduleName}</h2>
              <div className="flex gap-2 mt-2">
                 <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase tracking-widest">OED English Active</span>
              </div>
            </div>
            
            <div className="relative z-10 flex flex-col sm:flex-row items-stretch gap-6 w-full lg:w-auto">
              {/* Compliance Metrics */}
              <div className="bg-slate-50 px-6 py-5 rounded-2xl border border-slate-100 flex-1 min-w-[250px]">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Compliance Metrics</h4>
                <div className="space-y-3">
                  {report.qaScores.map((s, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-black uppercase">
                        <span className="text-slate-500">{s.area}</span>
                        <span className="text-slate-900">{s.score}/5</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className={`h-full bg-slate-900 transition-all duration-1000`} style={{ width: `${(s.score/5)*100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pedagogical Score */}
              <div className="text-center bg-slate-50 px-8 py-5 rounded-2xl border border-slate-100 flex flex-col justify-center min-w-[160px]">
                <div className="text-4xl font-black text-slate-900">{report.overallScore}%</div>
                <div className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mt-2">Pedagogical Score</div>
              </div>
            </div>
          </div>

          {/* Table A: Content Validation (Only for Comparison) */}
          {report.auditMode !== 'direct' && (
            <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-slate-50 px-8 py-5 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-3 uppercase text-sm tracking-widest">
                  <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">A</span>
                  Content Transfer Validation
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <th className="px-8 py-4 border-b">Section</th>
                      <th className="px-8 py-4 border-b">Missing/Incorrect</th>
                      <th className="px-8 py-4 border-b">Auditor Insight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.transferFindings.map((f, i) => (
                      <tr key={i} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-8 py-6 font-bold text-slate-800 align-top w-1/4">{f.section}</td>
                        <td className="px-8 py-6 align-top space-y-2">
                          {f.missing && <div className="text-red-600"><span className="font-black text-[10px] uppercase block">Missing:</span>{f.missing}</div>}
                          {f.incorrect && <div className="text-orange-600"><span className="font-black text-[10px] uppercase block">Incorrect:</span>{f.incorrect}</div>}
                        </td>
                        <td className="px-8 py-6 text-slate-500 italic text-xs align-top bg-slate-50/20">{f.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Issues Log & Correction Path */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-slate-50 px-8 py-4 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Issues Log & Correction Path</h4>
              <span className="text-[10px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded">{report.issues.length} Items Found</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-3">Lesson Title</th>
                    <th className="px-8 py-3">Location</th>
                    <th className="px-8 py-3">Severity</th>
                    <th className="px-8 py-3">Issue Detail</th>
                    <th className="px-8 py-3">Action Required</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.issues.map((issue, i) => (
                    <tr key={i} className="group hover:bg-slate-50/50">
                      <td className="px-8 py-4 font-bold text-slate-700 text-xs">{issue.lessonTitle || 'N/A'}</td>
                      <td className="px-8 py-4 font-mono text-[10px] text-slate-400">{issue.location}</td>
                      <td className="px-8 py-4">{getSeverityBadge(issue.severity)}</td>
                      <td className="px-8 py-4 text-slate-800 font-medium leading-relaxed">{issue.issue}</td>
                      <td className="px-8 py-4 text-blue-700 font-bold bg-blue-50/10 transition-colors">{issue.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section D: Recommendation */}
          <section className="bg-slate-900 text-white rounded-3xl p-10 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-10 items-center">
              <div className="md:col-span-3 space-y-4">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-white/10 rounded-xl">
                      <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                   </div>
                   <h3 className="text-2xl font-black uppercase tracking-tighter italic">Final Audit Verdict</h3>
                </div>
                <div className={`inline-block px-4 py-2 rounded-lg font-black text-xs uppercase tracking-widest ${report.recommendation.status.includes('Approved') ? 'bg-green-600' : 'bg-red-600'}`}>
                   {report.recommendation.status}
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {report.recommendation.comment}
                </p>
              </div>
              <div className="md:col-span-1 print:hidden relative z-50">
                 <button 
                   type="button"
                   onClick={() => {
                     console.log("Print button clicked");
                     window.focus();
                     setTimeout(() => {
                       try {
                         window.print();
                       } catch (e) {
                         console.error("Print error:", e);
                         alert("Browser blocked the print dialog. Please use Ctrl+P (or Cmd+P) to print manually.");
                       }
                     }, 100);
                   }} 
                   className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-2xl active:scale-95 cursor-pointer"
                 >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Print Full Log
                 </button>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
          </section>
        </div>
      )}
    </div>
  );
};

export default QAAnalyzer;
