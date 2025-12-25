
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Upload, 
  Link as LinkIcon, 
  Type as TextIcon, 
  Loader2, 
  ChevronRight,
  AlertCircle,
  RefreshCcw,
  BarChart3,
  FileText
} from 'lucide-react';
import { AnalysisReport, AnalysisStatus, InputMode } from './types';
import { verifyContent } from './services/gemini';
import ClaimRow from './components/ClaimRow';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [mode, setMode] = useState<InputMode>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(AnalysisStatus.EXTRACTING);
    setError(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64 = (event.target?.result as string).split(',')[1];
        setStatus(AnalysisStatus.IDENTIFYING);
        const result = await verifyContent(base64, file.type, true);
        setReport(result);
        setStatus(AnalysisStatus.COMPLETED);
      } catch (err: any) {
        setError(err.message || "Failed to analyze file.");
        setStatus(AnalysisStatus.ERROR);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    const content = mode === 'text' ? textInput : urlInput;
    if (!content.trim()) return;
    setStatus(AnalysisStatus.IDENTIFYING);
    setError(null);
    try {
      const result = await verifyContent(content);
      setReport(result);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err: any) {
      setError(err.message || "Failed to verify content.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const reset = () => {
    setReport(null);
    setStatus(AnalysisStatus.IDLE);
    setError(null);
    setTextInput('');
    setUrlInput('');
  };

  const chartData = report ? report.claims.map((c, i) => ({
    name: `Claim ${i + 1}`,
    score: c.veracityScore,
    claim: c.claim
  })) : [];

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-blue-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Veritas<span className="text-blue-600">AI</span></span>
          </div>
          {status === AnalysisStatus.COMPLETED && (
            <button onClick={reset} className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors">
              <RefreshCcw className="w-4 h-4" />
              Reset
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 md:mt-12">
        {status === AnalysisStatus.IDLE && (
          <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-3">
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Claim Verification Engine</h1>
              <p className="text-slate-500">Break down content into independent claims and verify their veracity.</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
              <div className="flex border-b border-slate-100">
                <button onClick={() => setMode('text')} className={`flex-1 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${mode === 'text' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 bg-slate-50'}`}><TextIcon className="w-4 h-4" /> Text</button>
                <button onClick={() => setMode('url')} className={`flex-1 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${mode === 'url' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 bg-slate-50'}`}><LinkIcon className="w-4 h-4" /> URL</button>
                <button onClick={() => setMode('file')} className={`flex-1 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${mode === 'file' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 bg-slate-50'}`}><Upload className="w-4 h-4" /> File</button>
              </div>
              <div className="p-6">
                {mode === 'text' ? (
                  <div className="space-y-4">
                    <textarea value={textInput} onChange={(e) => setTextInput(e.target.value)} placeholder="Paste text here..." className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
                    <button onClick={handleAnalyze} disabled={!textInput.trim()} className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2">Verify Claims <ChevronRight className="w-5 h-5" /></button>
                  </div>
                ) : mode === 'url' ? (
                  <div className="space-y-4">
                    <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://example.com/article" className="w-full px-4 py-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                    <button onClick={handleAnalyze} disabled={!urlInput.trim()} className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2">Extract & Verify <ChevronRight className="w-5 h-5" /></button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-50">
                    <div className="flex flex-col items-center py-5"><FileText className="w-10 h-10 text-slate-400 mb-2" /><p className="text-sm text-slate-600">Click to upload document or image</p></div>
                    <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.png,.jpg,.jpeg,.txt" />
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {(status !== AnalysisStatus.IDLE && status !== AnalysisStatus.COMPLETED && status !== AnalysisStatus.ERROR) && (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <h2 className="text-xl font-bold text-slate-800">Verifying claims...</h2>
            <p className="text-slate-400 text-sm mt-1">Grounding against scientific sources</p>
          </div>
        )}

        {status === AnalysisStatus.ERROR && (
          <div className="max-w-xl mx-auto bg-white border border-rose-100 rounded-2xl p-10 text-center shadow-sm">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Analysis Error</h2>
            <p className="text-slate-600 mb-6">{error}</p>
            <button onClick={reset} className="px-8 py-2 bg-slate-900 text-white rounded-lg font-bold">Try Again</button>
          </div>
        )}

        {report && status === AnalysisStatus.COMPLETED && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Visual Overview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-800">Veracity Distribution</h2>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" hide />
                    <YAxis domain={[0, 10]} hide />
                    <Tooltip cursor={{fill: '#f8fafc'}} content={({ active, payload }) => {
                        if (active && payload?.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="bg-white p-2 border border-slate-200 shadow-lg rounded text-xs max-w-[200px]">
                              <p className="font-bold text-slate-800">{d.claim}</p>
                              <p className="text-blue-600 font-bold mt-1">Score: {d.score}/10</p>
                            </div>
                          );
                        }
                        return null;
                    }} />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={30}>
                      {chartData.map((e, i) => <Cell key={i} fill={e.score >= 8 ? '#10b981' : e.score >= 5 ? '#f59e0b' : '#f43f5e'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verification Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200">
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-slate-500">Claim & Reference</th>
                      <th className="py-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">Veracity</th>
                      <th className="py-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">Summary of Findings</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-slate-500">Sources</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.claims.map((claim, idx) => (
                      <ClaimRow key={idx} result={claim} index={idx} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-center text-xs text-slate-400 py-4">
              AI verification relies on search results. Always cross-verify for critical needs.
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
