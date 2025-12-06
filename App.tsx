import React, { useState, useEffect } from 'react';
import { Sparkles, Image as ImageIcon, Code, Download, RefreshCw, Loader2, AlertCircle, History } from 'lucide-react';
import { AspectRatio, GeneratedImage } from './types';
import { generateImageWithGemini } from './services/geminiService';
import { CodeViewer } from './components/CodeViewer';
import { ImageHistory } from './components/ImageHistory';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

  const aspectRatios: AspectRatio[] = ['1:1', '3:4', '4:3', '9:16', '16:9'];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setActiveTab('preview');

    try {
      const base64Data = await generateImageWithGemini(prompt, aspectRatio);
      
      const newImage: GeneratedImage = {
        id: crypto.randomUUID(),
        prompt: prompt,
        base64: base64Data,
        aspectRatio: aspectRatio,
        createdAt: Date.now(),
      };

      setImages(prev => [newImage, ...prev]);
      setSelectedImage(newImage);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while generating the image.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (img: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${img.base64}`;
    link.download = `gemini-gen-${img.id.slice(0, 8)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Gemini Image Studio
            </h1>
          </div>
          <div className="text-xs font-medium text-slate-500 bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 gap-6 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Controls & Input */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Configuration</h2>
            
            <form onSubmit={handleGenerate} className="flex flex-col gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your imagination... e.g., A cyberpunk street market in Tokyo at night, neon lights, rain reflection."
                  className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition-all placeholder:text-slate-600"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Aspect Ratio</label>
                <div className="grid grid-cols-5 gap-2">
                  {aspectRatios.map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      disabled={loading}
                      className={`
                        text-xs font-medium py-2 rounded-md border transition-all
                        ${aspectRatio === ratio 
                          ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/20' 
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600 hover:bg-slate-900'}
                      `}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className={`
                  w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all
                  ${loading || !prompt.trim()
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/25 active:scale-[0.98]'}
                `}
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                {loading ? 'Dreaming...' : 'Generate Image'}
              </button>
            </form>
          </div>

          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 shadow-xl flex-1 min-h-[300px] flex flex-col">
            <div className="flex items-center gap-2 mb-4">
               <History className="w-4 h-4 text-slate-400" />
               <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">History</h2>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[400px]">
              <ImageHistory 
                images={images} 
                onSelect={setSelectedImage}
                activeId={selectedImage?.id}
              />
            </div>
          </div>
        </div>

        {/* Right Panel: Preview & Code */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-4 border-b border-slate-800 px-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors relative
                ${activeTab === 'preview' ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}
              `}
            >
              <ImageIcon size={16} />
              Preview
              {activeTab === 'preview' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors relative
                ${activeTab === 'code' ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}
              `}
            >
              <Code size={16} />
              Python Code
              {activeTab === 'code' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full" />
              )}
            </button>
          </div>

          <div className="flex-1 bg-slate-900/50 rounded-xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col min-h-[500px]">
            {activeTab === 'preview' ? (
               <div className="flex-1 relative flex items-center justify-center bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-10 p-8">
                 {loading ? (
                   <div className="flex flex-col items-center gap-4 text-blue-400 animate-pulse">
                     <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                     <p className="font-mono text-sm tracking-widest uppercase">Processing...</p>
                   </div>
                 ) : error ? (
                   <div className="max-w-md p-6 bg-red-950/30 border border-red-900/50 rounded-lg flex items-center gap-4 text-red-200">
                     <AlertCircle className="w-6 h-6 shrink-0" />
                     <p className="text-sm">{error}</p>
                   </div>
                 ) : selectedImage ? (
                   <div className="relative group max-w-full max-h-full flex flex-col items-center">
                     <img 
                       src={`data:image/png;base64,${selectedImage.base64}`} 
                       alt={selectedImage.prompt}
                       className="max-w-full max-h-[70vh] rounded-lg shadow-2xl object-contain border border-slate-700/50"
                     />
                     <div className="mt-6 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={() => handleDownload(selectedImage)}
                          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700"
                        >
                          <Download size={16} />
                          Download PNG
                        </button>
                        <button
                          onClick={() => {
                            setPrompt(selectedImage.prompt);
                            setAspectRatio(selectedImage.aspectRatio);
                          }}
                          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700"
                        >
                          <RefreshCw size={16} />
                          Remix
                        </button>
                     </div>
                   </div>
                 ) : (
                   <div className="text-center text-slate-600">
                     <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
                     <p className="text-lg font-medium">Ready to Create</p>
                     <p className="text-sm">Enter a prompt on the left to get started.</p>
                   </div>
                 )}
               </div>
            ) : (
              <div className="flex-1 p-6 bg-slate-950">
                 {selectedImage || prompt ? (
                   <div className="max-w-3xl mx-auto w-full">
                     <div className="mb-4">
                       <h3 className="text-lg font-semibold text-slate-200 mb-1">Generate via Python</h3>
                       <p className="text-slate-400 text-sm">Use this snippet to reproduce the image generation in your local environment.</p>
                     </div>
                     <CodeViewer params={{ 
                       prompt: selectedImage?.prompt || prompt, 
                       aspectRatio: selectedImage?.aspectRatio || aspectRatio 
                     }} />
                   </div>
                 ) : (
                   <div className="h-full flex items-center justify-center text-slate-600">
                     <p>Generate an image or type a prompt to view the code.</p>
                   </div>
                 )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;