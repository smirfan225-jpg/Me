
import React, { useState } from 'react';
import { AppTab } from './types';
import ChatSection from './components/ChatSection';
import ImageSection from './components/ImageSection';
import SpeechSection from './components/SpeechSection';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);

  const NavItem = ({ tab, label, icon }: { tab: AppTab, label: string, icon: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${
        activeTab === tab 
          ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#030712]">
      {/* Header */}
      <header className="border-b border-white/5 px-8 py-4 flex items-center justify-between backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Aura AI
            </h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Creative Intelligence</p>
          </div>
        </div>
        
        <nav className="flex gap-2">
          <NavItem tab={AppTab.CHAT} label="Spark" icon="✨" />
          <NavItem tab={AppTab.IMAGE} label="Canvas" icon="🎨" />
          <NavItem tab={AppTab.SPEECH} label="Echo" icon="🎙️" />
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400">
            Powered by Gemini 3
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_70%)] pointer-events-none" />
        {activeTab === AppTab.CHAT && <ChatSection />}
        {activeTab === AppTab.IMAGE && <ImageSection />}
        {activeTab === AppTab.SPEECH && <SpeechSection />}
      </main>

      {/* Mobile Footer (Optional, but let's keep it clean) */}
    </div>
  );
};

export default App;
