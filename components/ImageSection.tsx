
import React, { useState } from 'react';
import { generateImage } from '../services/gemini';
import { ImageResult } from '../types';

const ImageSection: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<ImageResult[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const url = await generateImage(prompt, aspectRatio);
      setCurrentImage(url);
      setHistory(prev => [{
        id: Date.now().toString(),
        url,
        prompt,
        timestamp: Date.now()
      }, ...prev]);
    } catch (err) {
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-8 max-w-7xl mx-auto w-full px-8 py-8 overflow-hidden">
      {/* Controls */}
      <div className="w-full md:w-96 flex flex-col gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Describe your vision</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-600 focus:border-blue-500 transition-all resize-none"
            placeholder="A futuristic city with floating gardens, cinematic lighting, 8k resolution..."
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Aspect Ratio</label>
          <div className="grid grid-cols-3 gap-2">
            {(["1:1", "16:9", "9:16"] as const).map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`py-2 px-1 rounded-lg border transition-all text-xs font-medium ${
                  aspectRatio === ratio 
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                    : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
            isGenerating || !prompt.trim()
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90 shadow-xl shadow-blue-500/20'
          }`}
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Generating...
            </>
          ) : (
            <>
              <span>✨ Create Image</span>
            </>
          )}
        </button>

        <div className="mt-auto hidden md:block">
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Recent Creations</h3>
          <div className="grid grid-cols-2 gap-2">
            {history.slice(0, 4).map(img => (
              <img 
                key={img.id} 
                src={img.url} 
                className="w-full aspect-square object-cover rounded-lg border border-white/10 cursor-pointer hover:opacity-80"
                onClick={() => setCurrentImage(img.url)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl overflow-hidden flex items-center justify-center relative min-h-[400px]">
        {currentImage ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8">
            <img 
              src={currentImage} 
              alt="Generated" 
              className={`max-w-full max-h-full rounded-xl shadow-2xl transition-all duration-500 ${
                aspectRatio === '1:1' ? 'aspect-square' : aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16]'
              } object-cover`}
            />
            <button 
              onClick={() => {
                const link = document.createElement('a');
                link.href = currentImage;
                link.download = `aura-gen-${Date.now()}.png`;
                link.click();
              }}
              className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm font-medium transition-colors"
            >
              Download Artwork
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
              <span className="text-3xl">🏜️</span>
            </div>
            <p className="text-gray-500 font-medium">Your creative output will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageSection;
