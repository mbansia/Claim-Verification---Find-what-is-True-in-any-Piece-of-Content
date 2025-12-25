
import React from 'react';
import { VerificationResult } from '../types';
import { ExternalLink, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface Props {
  result: VerificationResult;
  index: number;
}

const ClaimRow: React.FC<Props> = ({ result, index }) => {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-700 bg-emerald-50 border-emerald-100';
    if (score >= 5) return 'text-amber-700 bg-amber-50 border-amber-100';
    return 'text-rose-700 bg-rose-50 border-rose-100';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 8) return <CheckCircle2 className="w-4 h-4" />;
    if (score >= 5) return <AlertTriangle className="w-4 h-4" />;
    return <XCircle className="w-4 h-4" />;
  };

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="py-4 pl-4 pr-3 text-sm font-medium text-slate-900 align-top">
        <div className="flex flex-col gap-1">
          <span className="text-slate-800 font-semibold leading-snug">{result.claim}</span>
          <span className="text-xs text-slate-400 font-normal italic">Ref: {result.quote}</span>
        </div>
      </td>
      <td className="py-4 px-3 align-top">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${getScoreColor(result.veracityScore)}`}>
          {getScoreIcon(result.veracityScore)}
          {result.veracityScore}/10
        </div>
      </td>
      <td className="py-4 px-3 text-sm text-slate-600 align-top max-w-xs">
        {result.summary}
      </td>
      <td className="py-4 pl-3 pr-4 text-sm align-top">
        <div className="flex flex-col gap-1.5">
          {result.sources.slice(0, 3).map((source, idx) => (
            <a
              key={idx}
              href={source.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 text-xs font-medium inline-flex items-center gap-1 truncate max-w-[120px]"
              title={source.title}
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              {source.title}
            </a>
          ))}
        </div>
      </td>
    </tr>
  );
};

export default ClaimRow;
