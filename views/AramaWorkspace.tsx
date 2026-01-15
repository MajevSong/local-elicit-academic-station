
import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { searchPapers } from '../services/paperService';
import { analyzePaperCloud } from '../services/geminiService';
import { analyzePaperLocal } from '../services/ollamaService';
import { Paper, AIStatus } from '../types';

export const AramaWorkspace: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { 
    papers, 
    setPapers, 
    appendPapers,
    updatePaper, 
    preferences, 
    toggleColumn, 
    setFilters, 
    savePaper, 
    unsavePaper,
    addToQueue,
    popFromQueue,
    aiStatus
  } = useStore();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    setPage(1);
    setHasMore(true);
    
    try {
      const results = await searchPapers(query, preferences.filters, 1);
      setPapers(results);
      
      // If we got results, assume there might be more unless it's empty
      if (results.length === 0) {
        setHasMore(false);
      } else {
        setHasMore(true); // Always allow at least one load more attempt if results exist
      }

      results.forEach(p => {
        if (p.abstract) {
          addToQueue({ paperId: p.id, doi: p.doi || '', abstract: p.abstract });
          updatePaper(p.id, { analysisStatus: 'queued' });
        }
      });
    } catch (err) {
      console.error("Search failed:", err);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!query || isLoadingMore) return;

    setIsLoadingMore(true);
    const nextPage = page + 1;
    
    try {
      const results = await searchPapers(query, preferences.filters, nextPage);
      if (results.length === 0) {
        setHasMore(false);
      } else {
        appendPapers(results);
        setPage(nextPage);
        
        results.forEach(p => {
          if (p.abstract) {
            addToQueue({ paperId: p.id, doi: p.doi || '', abstract: p.abstract });
            updatePaper(p.id, { analysisStatus: 'queued' });
          }
        });
        
        // Since we filter 300+ words, we don't stop just because the list is short.
        // We only stop if literally nothing matches.
        setHasMore(results.length > 0);
      }
    } catch (err) {
      console.error("Load more failed:", err);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const retryAnalysis = (paper: Paper) => {
    if (paper.abstract) {
      addToQueue({ paperId: paper.id, doi: paper.doi || '', abstract: paper.abstract });
      updatePaper(paper.id, { analysisStatus: 'queued' });
    }
  };

  useEffect(() => {
    let isProcessing = false;
    
    const process = async () => {
      if (isProcessing) return;
      const nextRequest = popFromQueue();
      if (!nextRequest) return;

      isProcessing = true;
      updatePaper(nextRequest.paperId, { analysisStatus: 'processing' });

      let result = null;
      const isLocalAvailable = aiStatus.ollama === AIStatus.CONNECTED;

      if (preferences.provider === 'Gemini' || (preferences.provider === 'Oto' && !isLocalAvailable)) {
        result = await analyzePaperCloud(nextRequest.abstract);
      } else {
        result = await analyzePaperLocal(
          nextRequest.abstract, 
          preferences.localAIEndpoint, 
          aiStatus.localType,
          preferences.localModel
        );
      }

      if (result) {
        updatePaper(nextRequest.paperId, {
          methodology: result.methodology,
          findings: result.findings,
          analysisStatus: 'completed'
        });
      } else {
        updatePaper(nextRequest.paperId, { analysisStatus: 'error' });
      }

      isProcessing = false;
    };

    const timer = setInterval(process, 1000);
    return () => clearInterval(timer);
  }, [popFromQueue, updatePaper, preferences.provider, preferences.localAIEndpoint, preferences.localModel, aiStatus.ollama, aiStatus.localType]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col items-center py-8 bg-surface border-b border-border shadow-sm">
        <form onSubmit={handleSearch} className="w-full max-w-3xl px-6">
          <div className="relative group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Araştırma sorunuzu yazın (örn: 'Neural Architecture Search')..."
              className="w-full bg-card border border-border rounded-2xl py-4 pl-12 pr-4 text-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all group-hover:border-primary/50"
            />
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xl group-hover:text-primary transition-colors"></i>
          </div>
        </form>

        <div className="flex items-center gap-6 mt-6 px-6 overflow-x-auto w-full justify-center">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Model:</span>
            <div className="flex bg-card border border-border rounded-lg p-1">
              {['Oto', 'Ollama', 'Gemini'].map((p) => (
                <button
                  key={p}
                  onClick={() => useStore.getState().setProvider(p as any)}
                  className={`px-3 py-1 rounded text-xs transition-colors ${
                    preferences.provider === p ? 'bg-primary text-white shadow-sm' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-6 w-px bg-border"></div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Yıl ≥</span>
              <input 
                type="number" 
                value={preferences.filters.minYear}
                onChange={(e) => setFilters({ minYear: parseInt(e.target.value) })}
                className="w-16 bg-card border border-border rounded px-2 py-1 text-xs focus:border-primary outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Atıf ≥</span>
              <input 
                type="number" 
                value={preferences.filters.minCitations}
                onChange={(e) => setFilters({ minCitations: parseInt(e.target.value) })}
                className="w-16 bg-card border border-border rounded px-2 py-1 text-xs focus:border-primary outline-none"
              />
            </div>
          </div>

          <div className="h-6 w-px bg-border"></div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => toggleColumn('methodology')}
              className={`text-xs px-3 py-1 rounded border transition-all ${preferences.columns.methodology ? 'border-primary text-primary bg-primary/10' : 'border-border text-gray-500'}`}
            >
              Metodoloji
            </button>
            <button 
              onClick={() => toggleColumn('findings')}
              className={`text-xs px-3 py-1 rounded border transition-all ${preferences.columns.findings ? 'border-primary text-primary bg-primary/10' : 'border-border text-gray-500'}`}
            >
              Bulgular
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-auto p-6 scroll-smooth">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-4 border-primary/10 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="animate-pulse font-medium">Akademik veritabanları taranıyor...</p>
            </div>
          ) : papers.length > 0 ? (
            <div className="space-y-6 pb-32">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="text-left text-[10px] text-gray-500 uppercase border-b border-border tracking-wider">
                    <th className="pb-4 px-4 font-bold">Makale Detayları</th>
                    <th className="pb-4 px-4 font-bold">Özet (Min 300 Kelime)</th>
                    {preferences.columns.methodology && <th className="pb-4 px-4 font-bold w-1/5">Metodoloji</th>}
                    {preferences.columns.findings && <th className="pb-4 px-4 font-bold w-1/5">Bulgular</th>}
                    <th className="pb-4 px-4 font-bold text-center">Eylem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {papers.map((paper) => (
                    <tr key={paper.id} className="hover:bg-card/50 transition-colors group">
                      <td className="py-6 px-4 max-w-sm align-top">
                        <div className="font-bold text-gray-100 group-hover:text-primary transition-colors mb-2 leading-snug text-sm">
                          {paper.title}
                        </div>
                        <div className="text-[11px] text-gray-500 mb-2">{paper.authors.join(', ')}</div>
                        <div className="flex items-center gap-3 text-[10px] text-gray-400 font-medium">
                          <span className="flex items-center gap-1 bg-border/40 px-1.5 py-0.5 rounded"><i className="fa-solid fa-calendar"></i> {paper.year}</span>
                          <span className="flex items-center gap-1 bg-border/40 px-1.5 py-0.5 rounded"><i className="fa-solid fa-quote-right"></i> {paper.citations}</span>
                          {paper.doi && (
                            <a href={`https://doi.org/${paper.doi}`} target="_blank" className="text-primary hover:underline">DOI <i className="fa-solid fa-arrow-up-right-from-square scale-75"></i></a>
                          )}
                        </div>
                      </td>
                      <td className="py-6 px-4 min-w-[300px] align-top">
                        <div className="text-[12px] text-gray-400 leading-relaxed italic line-clamp-6 hover:line-clamp-none transition-all cursor-help bg-surface/20 p-2 rounded-lg border border-transparent hover:border-border overflow-hidden">
                          {paper.abstract}
                        </div>
                      </td>
                      {preferences.columns.methodology && (
                        <td className="py-6 px-4 align-top text-xs">
                          {paper.analysisStatus === 'completed' ? (
                            <div className="text-gray-300 animate-in fade-in duration-500 leading-relaxed bg-primary/5 p-2 rounded border border-primary/10">{paper.methodology}</div>
                          ) : paper.analysisStatus === 'error' ? (
                            <div className="flex flex-col items-start gap-1.5 p-2 rounded bg-red-500/5 border border-red-500/10">
                               <span className="text-red-400 text-[10px] flex items-center gap-1 font-bold uppercase"><i className="fa-solid fa-circle-exclamation"></i> Hata</span>
                               <button onClick={() => retryAnalysis(paper)} className="text-[10px] text-gray-500 hover:text-white underline decoration-dotted">Yeniden Dene</button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-gray-500 italic text-[11px] p-2">
                              <i className="fa-solid fa-spinner fa-spin text-primary/50"></i>
                              {paper.analysisStatus === 'processing' ? 'İşleniyor...' : 'Sırada'}
                            </div>
                          )}
                        </td>
                      )}
                      {preferences.columns.findings && (
                        <td className="py-6 px-4 align-top text-xs">
                           {paper.analysisStatus === 'completed' ? (
                            <div className="text-gray-300 animate-in fade-in duration-500 leading-relaxed bg-primary/5 p-2 rounded border border-primary/10">{paper.findings}</div>
                          ) : paper.analysisStatus === 'error' ? (
                             <div className="flex flex-col items-start gap-1.5 p-2 rounded bg-red-500/5 border border-red-500/10">
                               <span className="text-red-400 text-[10px] flex items-center gap-1 font-bold uppercase"><i className="fa-solid fa-circle-exclamation"></i> Hata</span>
                               <button onClick={() => retryAnalysis(paper)} className="text-[10px] text-gray-500 hover:text-white underline decoration-dotted">Yeniden Dene</button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-gray-500 italic text-[11px] p-2">
                              <i className="fa-solid fa-spinner fa-spin text-primary/50"></i>
                              {paper.analysisStatus === 'processing' ? 'İşleniyor...' : 'Sırada'}
                            </div>
                          )}
                        </td>
                      )}
                      <td className="py-6 px-4 text-center align-top">
                        <button 
                          onClick={() => paper.isSaved ? unsavePaper(paper.id) : savePaper(paper)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                            paper.isSaved ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-110' : 'bg-card border border-border text-gray-500 hover:border-primary hover:text-primary active:scale-95'
                          }`}
                          title={paper.isSaved ? "Kitaplıktan Kaldır" : "Kitaplığa Kaydet"}
                        >
                          <i className={`fa-solid ${paper.isSaved ? 'fa-bookmark' : 'fa-plus'}`}></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {hasMore && (
                <div className="flex flex-col items-center justify-center py-10 border-t border-border mt-10">
                  <button 
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="flex items-center gap-3 px-12 py-5 bg-card border border-primary/20 rounded-2xl text-sm font-bold text-gray-200 hover:border-primary hover:bg-primary/5 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] transition-all shadow-xl disabled:opacity-50 group active:scale-95"
                  >
                    {isLoadingMore ? (
                      <i className="fa-solid fa-circle-notch fa-spin text-primary"></i>
                    ) : (
                      <i className="fa-solid fa-arrow-down group-hover:animate-bounce"></i>
                    )}
                    <span>{isLoadingMore ? 'Yeni Makaleler Çekiliyor...' : 'Daha Fazla Makale Getir'}</span>
                  </button>
                  <p className="text-[10px] text-gray-500 mt-4 uppercase tracking-widest font-bold">
                    Sayfa {page} sonuçları gösteriliyor
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4 opacity-40">
               <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center border border-border">
                  <i className="fa-solid fa-book-open text-3xl"></i>
               </div>
               <p className="text-lg font-medium">Araştırma yapmak için yukarıya bir sorgu girin.</p>
               <p className="text-xs text-center max-w-xs">Not: Sadece 300 kelime ve üzeri özeti bulunan makaleler listelenir.</p>
            </div>
          )}
        </div>

        <aside className="w-80 border-l border-border bg-card/30 flex flex-col hidden lg:flex">
          <div className="p-4 border-b border-border font-semibold text-xs flex items-center justify-between tracking-widest uppercase text-gray-500">
            <span className="flex items-center gap-2"><i className="fa-solid fa-comments text-primary"></i> Analiz Sohbeti</span>
            <span className="bg-primary/10 text-primary text-[9px] px-2 py-0.5 rounded-full font-extrabold tracking-tighter">BETA</span>
          </div>
          <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
             <div className="bg-surface/50 p-3 rounded-xl border border-border text-[11px] text-gray-400 shadow-inner">
               Seçili makalelerin içeriğine dayalı sorularınızı local AI kullanarak yanıtlayabilirim.
             </div>
             <div className="p-3 rounded-xl border border-primary/20 bg-primary/5 text-[10px] text-gray-400">
                <span className="text-primary font-bold">Aktif Model:</span> {preferences.localModel || 'Seçilmedi'}
             </div>
          </div>
          <div className="p-4 border-t border-border">
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Bir soru sorun..."
                disabled={aiStatus.ollama === AIStatus.DISCONNECTED && preferences.provider === 'Ollama'}
                className="w-full bg-surface border border-border rounded-xl py-2.5 pl-4 pr-10 text-[11px] focus:outline-none focus:border-primary transition-all shadow-inner disabled:opacity-50"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-primary hover:bg-primary/10 transition-all">
                <i className="fa-solid fa-paper-plane text-[10px]"></i>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
