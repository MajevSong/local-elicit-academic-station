
import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Workspace, AIStatus } from '../types';
import { checkLocalConnectivity, scanForLocalAI } from '../services/ollamaService';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentWorkspace, setWorkspace, aiStatus, setAIStatus, preferences, setLocalAIEndpoint, setLocalModel } = useStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempEndpoint, setTempEndpoint] = useState(preferences.localAIEndpoint);
  const [isScanning, setIsScanning] = useState(false);

  const refreshStatus = async () => {
    const result = await checkLocalConnectivity(preferences.localAIEndpoint);
    setAIStatus('ollama', result.connected ? AIStatus.CONNECTED : AIStatus.DISCONNECTED, result.type, result.models);

    if (result.models.length > 0 && !preferences.localModel) {
      setLocalModel(result.models[0].name);
    }
  };

  useEffect(() => {
    refreshStatus();
    const interval = setInterval(refreshStatus, 8000);
    return () => clearInterval(interval);
  }, [preferences.localAIEndpoint]);

  const handleSaveSettings = () => {
    let formatted = tempEndpoint.trim();
    if (formatted && !formatted.startsWith('http')) {
      formatted = 'http://' + formatted;
    }
    setLocalAIEndpoint(formatted);
    setIsSettingsOpen(false);
    refreshStatus();
  };

  const handleScan = async () => {
    setIsScanning(true);
    const found = await scanForLocalAI();
    if (found) {
      setTempEndpoint(found);
      const result = await checkLocalConnectivity(found);
      setAIStatus('ollama', result.connected ? AIStatus.CONNECTED : AIStatus.DISCONNECTED, result.type, result.models);
    }
    setIsScanning(false);
  };

  const copyInstallCmd = () => {
    navigator.clipboard.writeText('ollama run command-r7b');
    alert('Kopyalandı: ollama run command-r7b');
  };

  const workspaces: Workspace[] = ['Arama', 'Kitaplığım', 'Yazım Asistanı'];

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.3)]">
            <i className="fa-solid fa-bolt-lightning text-white"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Local Elicit <span className="text-[10px] text-primary font-mono tracking-tighter ml-1">RTX 5080 ULTRA</span></h1>
        </div>

        <nav className="flex bg-card p-1 rounded-xl border border-border shadow-inner">
          {workspaces.map((ws) => (
            <button
              key={ws}
              onClick={() => setWorkspace(ws)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${currentWorkspace === ws
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              {ws}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-xs">
          <div
            onClick={() => setIsSettingsOpen(true)}
            className={`flex items-center gap-2 px-3 py-1.5 bg-card border rounded-full cursor-pointer transition-all ${aiStatus.ollama === AIStatus.DISCONNECTED ? 'border-red-500/60 bg-red-500/5' : 'border-border hover:border-primary'
              }`}
          >
            <div className={`w-2 h-2 rounded-full ${aiStatus.ollama === AIStatus.CONNECTED ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 animate-pulse'}`}></div>
            <span className={`font-medium ${aiStatus.ollama === AIStatus.CONNECTED ? 'text-gray-700' : 'text-red-600'}`}>
              {aiStatus.ollama === AIStatus.CONNECTED ? `${preferences.localModel}` : 'Aksiyon Gerekli'}
            </span>
          </div>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-gray-600 hover:text-primary hover:border-primary/50 transition-all active:scale-90 shadow-lg"
          >
            <i className="fa-solid fa-gauge-high"></i>
          </button>
        </div>
      </header>

      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="bg-card border border-border w-full max-w-2xl rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="px-8 py-6 border-b border-border flex items-center justify-between bg-surface/50">
              <div className="flex flex-col">
                <h2 className="font-bold text-lg flex items-center gap-2 text-gray-900">
                  <i className="fa-solid fa-rocket text-primary"></i>
                  GPU Motor Ayarları
                </h2>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">RTX 5080 - 16GB VRAM İçin Optimize Edildi</span>
              </div>
              <button onClick={() => setIsSettingsOpen(false)} className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
              <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl flex gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
                  <i className="fa-solid fa-bolt text-xl"></i>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-900">En İyi Performans Modu: command-r7b</h4>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    RTX 5080 üzerinde en yüksek hızı <strong>command-r7b</strong> modeli ile alırsınız. Bu model VRAM'e tam sığar.
                  </p>
                  <button
                    onClick={copyInstallCmd}
                    className="mt-2 flex items-center gap-2 bg-card border border-border px-3 py-1.5 rounded-lg text-[10px] font-mono hover:border-primary transition-all group"
                  >
                    ollama run command-r7b <i className="fa-solid fa-copy group-hover:text-primary"></i>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">API Endpoint</label>
                  <input
                    type="text"
                    value={tempEndpoint}
                    onChange={(e) => setTempEndpoint(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-all font-mono"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Yüklü Modeller</label>
                  <select
                    value={preferences.localModel}
                    onChange={(e) => setLocalModel(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer"
                  >
                    {aiStatus.availableModels.map(m => (
                      <option key={m.name} value={m.name}>
                        {m.name} {m.name.includes('7b') ? '⚡ %100 GPU HIZI' : '⚠️ RAM KULLANIMI'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 bg-surface/50 border-t border-border flex justify-end gap-4 px-8">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-6 py-2.5 text-xs text-gray-600 hover:text-gray-900 transition-colors font-bold"
              >
                Kapat
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-10 py-2.5 bg-primary text-white rounded-xl text-xs font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                Ayarları Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-auto bg-surface relative">
        {children}
      </main>
    </div>
  );
};
