
import React, { useEffect, useState, useMemo } from 'react';
import { db } from '../db/db';
import { Paper } from '../types';
import { useStore } from '../store/useStore';
import { extractTextFromPDF } from '../services/utils';

export const KitapligimWorkspace: React.FC = () => {
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);
  const [previewPaper, setPreviewPaper] = useState<Paper | null>(null);
  const { unsavePaper, savePaper, removeAllPapers } = useStore();

  // Memoize blob URL to prevent iframe reloading
  const previewUrl = useMemo(() => {
    if (!previewPaper) return null;
    if (previewPaper.url) return previewPaper.url;
    if (previewPaper.fileBlob) return URL.createObjectURL(previewPaper.fileBlob as Blob);
    return null;
  }, [previewPaper]);

  // Cleanup blob URL when modal closes
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const fetchSaved = async () => {
    const papers = await db.papers.toArray();
    setSavedPapers(papers);
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleRemove = async (id: string) => {
    const paper = savedPapers.find(p => p.id === id);
    // Delete from physical storage if it exists on our local server
    if (paper?.url?.includes('localhost:3001/assets/')) {
      try {
        const filename = paper.url.split('/').pop();
        if (filename) {
          // Delete PDF
          await fetch(`http://localhost:3001/api/delete/${filename}`, { method: 'DELETE' });
          // Delete TXT
          const txtFilename = filename.replace(/\.pdf$/i, '.txt');
          await fetch(`http://localhost:3001/api/delete/${txtFilename}`, { method: 'DELETE' });
        }
      } catch (e) {
        console.error("Failed to delete physical file", e);
      }
    }

    await unsavePaper(id);
    fetchSaved();
  };

  const handleRemoveAll = async () => {
    if (confirm("Tüm kitaplığı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) {
      // Delete all physical files first
      for (const paper of savedPapers) {
        if (paper.url?.includes('localhost:3001/assets/')) {
          try {
            const filename = paper.url.split('/').pop();
            if (filename) {
              // Delete PDF
              await fetch(`http://localhost:3001/api/delete/${filename}`, { method: 'DELETE' });
              // Delete TXT
              const txtFilename = filename.replace(/\.pdf$/i, '.txt');
              await fetch(`http://localhost:3001/api/delete/${txtFilename}`, { method: 'DELETE' });
            }
          } catch (e) { console.error(e); }
        }
      }

      await removeAllPapers();
      fetchSaved();
    }
  };

  const handleClosePreview = () => {
    setPreviewPaper(null);
  }

  const handleReadFullText = (paper: Paper) => {
    console.log("Opening preview for:", paper.title);
    console.log("FileBlob:", paper.fileBlob);
    console.log("URL:", paper.url);

    if (paper.fileBlob || paper.url) {
      setPreviewPaper(paper);
    } else {
      console.warn("PDF/URL not found for paper");
      alert("Dosya bulunamadı. Lütfen tekrar yükleyin.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList: File[] = Array.from(files);

    for (const file of fileList) {
      let extractedText = "";
      let assetUrl = "";

      // 1. Upload to Server (Physical Assets Folder)
      console.log(`[UPLOAD] Starting upload of ${file.name} to backend...`);
      try {
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('http://localhost:3001/api/upload', {
          method: 'POST',
          body: formData
        });

        if (uploadRes.ok) {
          const data = await uploadRes.json();
          assetUrl = `http://localhost:3001${data.path}`;
          console.log(`[UPLOAD] SUCCESS: ${assetUrl}`);
        } else {
          console.error(`[UPLOAD] FAILED with status: ${uploadRes.status}`);
        }
      } catch (uploadErr) {
        console.error("[UPLOAD] ERROR - Server might not be running:", uploadErr);
        alert(`HATA: Dosya sunucuya yüklenemedi. Sunucu çalışıyor mu?\n${uploadErr}`);
      }

      // 2. Extract Text (Client-side) - ALWAYS try this
      console.log(`[EXTRACT] Starting text extraction for ${file.name}...`);
      try {
        extractedText = await extractTextFromPDF(file);
        console.log(`[EXTRACT] SUCCESS: ${extractedText.length} characters extracted`);
      } catch (e) {
        console.error("[EXTRACT] FAILED:", e);
        extractedText = ""; // Set to empty string so we continue
      }

      // 3. Save text to .txt file on server - ATTEMPT REGARDLESS of PDF upload status
      if (extractedText && extractedText.length > 0) {
        console.log(`[TEXT] Attempting to save ${extractedText.length} chars to TXT file...`);
        try {
          const txtResponse = await fetch('http://localhost:3001/api/save-text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              content: extractedText
            })
          });

          if (txtResponse.ok) {
            console.log(`[TEXT] SUCCESS: TXT file saved`);
          } else {
            console.error(`[TEXT] FAILED: Server returned ${txtResponse.status}`);
          }
        } catch (txtErr) {
          console.error("[TEXT] ERROR saving text file:", txtErr);
        }
      } else {
        console.warn(`[TEXT] SKIPPED: No text extracted from ${file.name}`);
      }

      const newPaper: Paper = {
        id: crypto.randomUUID(),
        title: file.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "),
        authors: ["Yüklenen Dosya"],
        year: new Date().getFullYear(),
        citations: 0,
        abstract: extractedText ? (extractedText.slice(0, 500) + (extractedText.length > 500 ? "..." : "")) : "Dosya içeriği yerel analiz için hazır.",
        source: 'Upload',
        analysisStatus: 'idle',
        isSaved: true,
        fileBlob: file,
        url: assetUrl || undefined,
        fullText: extractedText
      };

      await savePaper(newPaper);
      console.log(`[SAVE] Paper saved to DB with URL: ${assetUrl}`);
    }

    fetchSaved();
    e.target.value = '';
  };

  return (
    <div className="p-8 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold mb-1">Kitaplığım</h2>
          <p className="text-gray-500">Kaydedilen ve yüklenen akademik materyalleriniz.</p>
        </div>

        <div className="flex gap-4">
          {savedPapers.length > 0 && (
            <button
              onClick={handleRemoveAll}
              className="flex items-center gap-2 px-4 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 transition-colors"
            >
              <i className="fa-solid fa-trash-can"></i>
              Tümünü Sil
            </button>
          )}
          <label className="flex items-center gap-2 px-6 py-3 bg-primary rounded-xl font-bold text-white shadow-lg cursor-pointer hover:scale-105 transition-all shadow-primary/20">
            <i className="fa-solid fa-file-circle-plus"></i>
            Makaleleri Yükle (PDF)
            <input
              type="file"
              className="hidden"
              accept=".pdf"
              multiple
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {savedPapers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-10">
            {savedPapers.map(paper => (
              <div key={paper.id} className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-all group shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      {paper.source === 'Upload' && (
                        <span className="text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded font-bold uppercase">PDF</span>
                      )}
                      <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{paper.title}</h3>
                    </div>
                    <p className="text-xs text-gray-500">{paper.authors.join(', ')} • {paper.year}</p>
                  </div>
                  <button
                    onClick={() => handleRemove(paper.id)}
                    className="text-gray-500 hover:text-red-500 p-2 transition-colors"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="text-xs bg-surface/50 p-3 rounded-lg border border-border">
                    <p className="text-gray-400 line-clamp-2 italic">{paper.abstract}</p>
                  </div>

                  {(paper.methodology || paper.findings) ? (
                    <div className="grid grid-cols-2 gap-2">
                      {paper.methodology && (
                        <div className="text-[11px] bg-primary/5 p-2 rounded border border-primary/10">
                          <span className="text-primary font-bold uppercase text-[8px] block mb-1">Metodoloji</span>
                          <p className="text-gray-300 line-clamp-1">{paper.methodology}</p>
                        </div>
                      )}
                      {paper.findings && (
                        <div className="text-[11px] bg-primary/5 p-2 rounded border border-primary/10">
                          <span className="text-primary font-bold uppercase text-[8px] block mb-1">Bulgular</span>
                          <p className="text-gray-300 line-clamp-1">{paper.findings}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[10px] text-gray-500 bg-border/20 p-2 rounded">
                      <i className="fa-solid fa-wand-magic-sparkles text-primary/50"></i>
                      <span>Analiz henüz yapılmadı.</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    <span className="text-[10px] bg-border/40 px-2 py-0.5 rounded text-gray-400 font-medium">Kaynak: {paper.source}</span>
                  </div>
                  <button
                    onClick={() => handleReadFullText(paper)}
                    className="text-primary text-xs font-bold flex items-center gap-1 hover:underline group-hover:gap-2 transition-all"
                  >
                    İncele <i className="fa-solid fa-chevron-right text-[10px]"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600 border-2 border-dashed border-border rounded-3xl bg-card/20">
            <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-4 rotate-3">
              <i className="fa-solid fa-folder-open text-3xl text-gray-700"></i>
            </div>
            <p className="text-lg font-medium text-gray-400">Kitaplığınız Boş</p>
            <p className="text-sm text-gray-500 max-w-xs text-center mt-2">
              Arama sekmesinden makale ekleyebilir veya yerel PDF dosyalarınızı sürükleyip bırakarak yükleyebilirsiniz.
            </p>
          </div>
        )}
      </div>

      {/* PDF Preview Modal */}
      {previewPaper && (
        <div className="fixed inset-0 bg-black/80 z-[9999] flex flex-col p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-t-xl p-3 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 truncate">{previewPaper.title}</h3>
            <button onClick={handleClosePreview} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-lg text-sm font-bold">
              Kapat <i className="fa-solid fa-xmark ml-1"></i>
            </button>
          </div>
          <div className="flex-1 bg-gray-100 rounded-b-xl overflow-hidden relative">
            {previewUrl ? (
              <iframe
                src={previewUrl}
                className="w-full h-full border-none"
                title="PDF Preview"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Görüntülenecek dosya yok.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
