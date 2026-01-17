
import React, { useState, useRef } from 'react';
import { textToSpeech } from '../services/gemini';

const SpeechSection: React.FC = () => {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [voice, setVoice] = useState('Kore');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const voices = [
    { name: 'Kore', emoji: '🤵', desc: 'Professional & Clear' },
    { name: 'Puck', emoji: '🧚', desc: 'Soft & Friendly' },
    { name: 'Charon', emoji: '💀', desc: 'Deep & Commanding' },
    { name: 'Fenrir', emoji: '🐺', desc: 'Rugged & Bold' }
  ];

  const handleSynthesize = async () => {
    if (!text.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const base64 = await textToSpeech(text, voice);
      
      // Convert raw PCM bytes to a playable format. 
      // Gemini TTS returns raw PCM. For simplicity in this demo browser environment, 
      // we'll assume a standard base64 audio handling or use the provided helper logic.
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // NOTE: Gemini TTS returns raw PCM. A real implementation needs an AudioContext to play it.
      // For this UI, let's wrap it in a Blob and create a URL.
      // (Simplified: real PCM usually needs a WAV header for HTMLAudioElement)
      // Here we use the AudioContext directly for world-class quality.
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
      }
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
      
      // Track as "URL" for UI state
      setAudioUrl("active");
    } catch (err) {
      alert("Failed to synthesize speech.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-8 py-12 h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Echo Voice Studio</h2>
        <p className="text-gray-500">Transform your scripts into high-quality human-like speech.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Voice Character</label>
            <div className="grid grid-cols-2 gap-3">
              {voices.map((v) => (
                <button
                  key={v.name}
                  onClick={() => setVoice(v.name)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    voice === v.name 
                      ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-900/10' 
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{v.emoji}</span>
                    <span className="font-bold text-white">{v.name}</span>
                  </div>
                  <p className="text-[10px] text-gray-500 font-medium">{v.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Script</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to speak..."
              className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-blue-500 transition-all resize-none"
            />
          </div>

          <button
            onClick={handleSynthesize}
            disabled={isProcessing || !text.trim()}
            className={`w-full py-5 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 ${
              isProcessing || !text.trim()
                ? 'bg-gray-800 text-gray-600'
                : 'bg-white text-black hover:bg-gray-200'
            }`}
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
            ) : (
              <span className="text-xl">🔊</span>
            )}
            {isProcessing ? "Synthesizing..." : "Generate & Play"}
          </button>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center relative">
          <div className="w-32 h-32 bg-blue-600/10 rounded-full flex items-center justify-center border border-blue-500/20 mb-6">
             <div className={`w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center animate-pulse ${isProcessing ? 'scale-110' : 'scale-100'}`}>
                <span className="text-4xl">🎙️</span>
             </div>
          </div>
          <div className="text-center">
            <h4 className="text-xl font-bold mb-2">Live Playback</h4>
            <p className="text-gray-500 text-sm max-w-[200px]">
              {audioUrl ? "Audio playing via high-fidelity AudioContext" : "Voice synthesis will render here"}
            </p>
          </div>
          
          {/* Visualizer Mockup */}
          <div className="mt-12 flex items-end gap-1 h-12">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i} 
                className={`w-1 bg-blue-500 rounded-full transition-all duration-300 ${
                  isProcessing ? 'animate-bounce' : 'h-2 opacity-30'
                }`}
                style={{ height: isProcessing ? `${Math.random() * 100}%` : '8px', animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeechSection;
