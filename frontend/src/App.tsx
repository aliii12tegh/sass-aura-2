import React, { useState, useRef } from 'react';
import { Play, Loader2, Volume2, Settings2, Download, Mic2 } from 'lucide-react';

const SPEAKERS = [
  "amalthea", "andromeda", "apollo", "arcas", "aries", "asteria", "athena", "atlas", 
  "aurora", "callista", "cora", "cordelia", "delia", "draco", "electra", "harmonia", 
  "helena", "hera", "hermes", "hyperion", "iris", "janus", "juno", "jupiter", "luna", 
  "mars", "minerva", "neptune", "odysseus", "ophelia", "orion", "orpheus", "pandora", 
  "phoebe", "pluto", "saturn", "thalia", "theia", "vesta", "zeus"
];

const ENCODINGS = ["linear16", "flac", "mulaw", "alaw", "mp3", "opus", "aac"];
const CONTAINERS = ["none", "wav", "ogg"];

export default function App() {
  const [text, setText] = useState('Welcome to Aura. The most advanced, context-aware artificial voice model designed to breathe life into your applications.');
  const [speaker, setSpeaker] = useState('luna');
  const [encoding, setEncoding] = useState('linear16');
  const [container, setContainer] = useState('wav');
  const [sampleRate, setSampleRate] = useState(24000);
  
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    // Revoke previous URL to prevent memory leaks
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const response = await fetch('http://localhost:8787', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          speaker,
          encoding,
          container,
          sample_rate: sampleRate
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to generate audio');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      
      // Auto-play when ready
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.error("Autoplay failed:", e));
        }
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-12 relative overflow-hidden flex flex-col pt-20">
      {/* Background blobs for aesthetic */}
      <div className="bg-blob bg-primary w-[500px] h-[500px] top-[-100px] right-[-100px]"></div>
      <div className="bg-blob bg-secondary w-[400px] h-[400px] bottom-[-50px] left-[-50px]"></div>

      <div className="max-w-5xl w-full mx-auto relative z-10 flex flex-col gap-10">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 glass-panel mb-4">
            <Mic2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Meet <span className="text-gradient font-bold">Aura-2</span>
          </h1>
          <p className="text-textMuted text-lg md:text-xl max-w-2xl mx-auto">
            Experience next-generation context-aware text-to-speech with natural pacing and profound expressiveness.
          </p>
        </header>

        {/* Main Content */}
        <div className="grid md:grid-cols-[1fr_350px] gap-8 mt-4">
          
          {/* Left Column: Text Input & Player */}
          <div className="space-y-6">
            <div className="glass-panel p-1">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type something magical here..."
                className="w-full h-48 md:h-64 bg-transparent resize-none p-6 text-xl md:text-2xl text-textMain placeholder-textMuted/50 focus:outline-none leading-relaxed"
              />
              <div className="flex justify-between items-center px-6 py-4 border-t border-white/5 bg-surfaceHighlight/30 rounded-b-2xl">
                <span className="text-xs text-textMuted font-medium uppercase tracking-wider">
                  {text.length} characters
                </span>
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !text.trim()}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-medium flex items-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none group relative overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shine" />
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      Generate Speech
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl backdrop-blur-md">
                {error}
              </div>
            )}

            {/* Audio Player Container */}
            {audioUrl && (
              <div className="glass-panel p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Volume2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white">Generated Output</h3>
                    <p className="text-sm text-textMuted">Speaker: {speaker} • {encoding}</p>
                  </div>
                  <a 
                    href={audioUrl} 
                    download={`aura-${speaker}-${Date.now()}.${encoding}`}
                    className="ml-auto p-2 hover:bg-white/5 rounded-lg transition-colors text-textMuted hover:text-white"
                    title="Download Audio"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                </div>
                <audio
                  ref={audioRef}
                  controls
                  className="w-full rounded-lg"
                  src={audioUrl}
                />
              </div>
            )}
          </div>

          {/* Right Column: Settings */}
          <div className="glass-panel p-6 space-y-8 h-fit">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <Settings2 className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Voice Settings</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted block">Speaker Profile</label>
                <select 
                  value={speaker} 
                  onChange={(e) => setSpeaker(e.target.value)}
                  className="input-base"
                >
                  {SPEAKERS.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted block">Encoding Format</label>
                <select 
                  value={encoding} 
                  onChange={(e) => setEncoding(e.target.value)}
                  className="input-base"
                >
                  {ENCODINGS.map(s => (
                    <option key={s} value={s}>{s.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted block">Container</label>
                <select 
                  value={container} 
                  onChange={(e) => setContainer(e.target.value)}
                  className="input-base"
                >
                  {CONTAINERS.map(s => (
                    <option key={s} value={s}>{s === 'none' ? 'None (Raw Stream)' : s.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted block">Sample Rate (Hz)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="8000" max="48000" step="8000"
                    value={sampleRate} 
                    onChange={(e) => setSampleRate(Number(e.target.value))}
                    className="flex-1 accent-primary"
                  />
                  <span className="text-white text-sm font-medium w-16 text-right">{sampleRate}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
