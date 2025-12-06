import React from 'react';
import { PythonCodeParams } from '../types';
import { generatePythonSnippet } from '../services/geminiService';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeViewerProps {
  params: PythonCodeParams;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ params }) => {
  const [copied, setCopied] = React.useState(false);
  const code = generatePythonSnippet(params.prompt, params.aspectRatio);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-300">
          <Terminal size={18} />
          <span className="text-sm font-mono font-medium">generator.py</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-700/50 hover:bg-slate-700 px-2 py-1 rounded"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy Code"}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="font-mono text-sm leading-relaxed text-emerald-400">
          {code}
        </pre>
      </div>
      <div className="px-4 py-2 bg-slate-800/50 text-xs text-slate-500 border-t border-slate-800">
        Requires <code>google-genai</code> package.
      </div>
    </div>
  );
};