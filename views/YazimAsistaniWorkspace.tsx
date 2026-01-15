


import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { generateDraftLocal, analyzeChartLocal } from '../services/ollamaService';
import { generateDraftCloud } from '../services/geminiService';
import { AIStatus, Paper } from '../types';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun } from 'docx';
import saveAs from 'file-saver';
import { db } from '../db/db';

export const YazimAsistaniWorkspace: React.FC = () => {
  const { preferences, aiStatus } = useStore();
  const [params, setParams] = useState({
    topic: '',
    thesis: '',
    scope: '',
    tone: 'Q1 Academic - IJRES Format',
    wordCount: '4000'
  });
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chartFiles, setChartFiles] = useState<File[]>([]);
  const [selectedPaperIds, setSelectedPaperIds] = useState<string[]>([]);
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);

  // Load papers from library
  useEffect(() => {
    db.papers.toArray().then(setSavedPapers);
  }, []);

  const handleGenerate = async () => {
    if (!params.topic) {
      alert('Lütfen önce bir konu girin');
      return;
    }

    // ⛔ STRICT VALIDATION: Require references (NotebookLM mode)
    if (selectedPaperIds.length === 0) {
      const confirm = window.confirm(
        '❌ KAYNAK SEÇMEDİNİZ!\n\n' +
        'NotebookLM Modu: AI sadece kaynaklarınızdan yazmalı.\n' +
        'Kaynak olmadan AI kendi bilgisinden yazacak (hallucination risk!).\n\n' +
        'Devam edilsin mi?'
      );
      if (!confirm) return;
    }

    setIsGenerating(true);
    try {
      let draft = '';
      let chartAnalysis = '';

      // Get selected papers for strict reference-only mode
      const selectedPapers = savedPapers.filter(p =>
        selectedPaperIds.includes(p.id)
      );

      // Warn about papers without full text
      const withoutFullText = selectedPapers.filter(p => !p.fullText || p.fullText.length === 0);
      if (withoutFullText.length > 0) {
        console.warn('⚠️ Papers without full text:', withoutFullText.map(p => p.title));
      }

      console.log(`[Draft Generation] Using ${selectedPapers.length} references (${selectedPapers.filter(p => p.fullText).length} with full text)`);

      // Filter selected papers (assuming all saved papers are selected for now, or add selection logic back if needed)
      // Since 'Select All' was a previous task, let's assume we want to use all saved papers for now or add a selector.
      // Based on previous context, 'Select All' was added. But in this file view (Step 438) I don't see distinct selection state?
      // Wait, 'savedPapers' is not even in the state in Step 438 view!
      // Ah, I missed 'savedPapers' in the file view?
      // Let me re-read lines 10-17.
      // Lines 10-11: const { preferences, aiStatus } = useStore();
      // It seems 'savedPapers' is missing from useStore destructuring or local state?
      // In Step 329 (original file), lines 8-9: const [savedPapers, setSavedPapers] = useState<Paper[]>([]);
      // In Step 438, lines 10-18: NO savedPapers state!

      // I need to add savedPapers back if I want references.
      // For now, let's fix the Chart part first.



      if (chartFiles.length > 0) {
        const analyses = await Promise.all(chartFiles.map(async (file, index) => {
          const toBase64 = (f: File) => new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(f);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
          });

          const base64Full = await toBase64(file);
          const base64Image = base64Full.replace(/^data:image\/[a-z]+;base64,/, "");

          // USER REQUEST: Use llama3.2-vision for charts
          const vModel = preferences.visionModel || 'llama3.2-vision';

          const analysis = await analyzeChartLocal(base64Image, preferences.localAIEndpoint, vModel);
          return `FIGURE ${index + 1} (${file.name}) ANALYSIS:\n${analysis}\n`;
        }));

        chartAnalysis = analyses.join('\n\n');

        // Debug: Analysis file download removed
        // saveAs(blob, "chart_analysis_debug.txt");
      }

      const isLocalAvailable = aiStatus.ollama === AIStatus.CONNECTED;

      if (preferences.provider === 'Gemini' || (preferences.provider === 'Oto' && !isLocalAvailable)) {
        draft = await generateDraftCloud(params);
      } else {
        if (!isLocalAvailable) {
          alert("Lütfen önce ayarlar menüsünden yerel GPU/Ollama bağlantısını kurun.");
          setIsGenerating(false);
          return;
        }
        // USER REQUEST: Use command-r7b for writing
        const writerModel = preferences.localModel || 'command-r7b';

        draft = await generateDraftLocal(
          { ...params, chartAnalysis, references: selectedPapers },
          preferences.localAIEndpoint,
          aiStatus.localType,
          writerModel
        );
      }
      setOutput(draft);
    } catch (err) {
      setOutput("Hata: Taslak oluşturulamadı. Model bağlantısını kontrol edin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportToDocx = async () => {
    if (!output) return;

    // Split output into paragraphs more intelligently
    const sections = output.split('\n').filter(line => line.trim() !== '');

    const docChildren: Paragraph[] = [];

    for (const line of sections) {
      // Check for [FIGURE_N] tags
      const figureMatch = line.match(/\[FIGURE_(\d+)\]/);
      if (figureMatch) {
        const figIndex = parseInt(figureMatch[1]) - 1;
        if (chartFiles[figIndex]) {
          try {
            const toArrayBuffer = (file: File) => new Promise<ArrayBuffer>((resolve, reject) => {
              const reader = new FileReader();
              reader.readAsArrayBuffer(file);
              reader.onload = () => resolve(reader.result as ArrayBuffer);
              reader.onerror = reject;
            });

            const buffer = await toArrayBuffer(chartFiles[figIndex]);

            docChildren.push(new Paragraph({
              children: [
                new ImageRun({
                  data: buffer,
                  transformation: {
                    width: 400,
                    height: 300,
                  },
                  type: "png", // Required property
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 200 }
            }));

            docChildren.push(new Paragraph({
              text: `Figure ${figIndex + 1}: ${chartFiles[figIndex].name}`,
              alignment: AlignmentType.CENTER,
              style: "Caption"
            }));

            continue; // Skip adding the tag as text
          } catch (e) {
            console.error("Image processing error", e);
          }
        }
      }

      // Heading 1 (e.g. # TITLE)
      if (line.startsWith('# ') || (line.match(/^[A-Z\s]+$/) && line.length < 100 && !line.includes(':'))) {
        docChildren.push(new Paragraph({
          text: line.replace('# ', '').trim(),
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 400, after: 200 }
        }));
      }
      // Heading 2 (e.g. 1. INTRODUCTION or ## Section)
      else if (line.match(/^\d\.\s+[A-Z\s]+$/) || line.startsWith('## ')) {
        docChildren.push(new Paragraph({
          text: line.replace('## ', '').trim(),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 }
        }));
      }
      // Heading 3 (e.g. 1.1. Subsection)
      else if (line.match(/^\d\.\d\./)) {
        docChildren.push(new Paragraph({
          text: line.trim(),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 100 }
        }));
      }
      else {
        // Standard Paragraph with basic Markdown support for bold
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const textRuns = parts.map(part => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return new TextRun({
              text: part.replace(/\*\*/g, ''),
              bold: true,
              font: "Times New Roman"
            });
          }
          return new TextRun({
            text: part,
            font: "Times New Roman"
          });
        });

        docChildren.push(new Paragraph({
          children: textRuns,
          spacing: { after: 120 },
          alignment: AlignmentType.JUSTIFIED
        }));
      }
    }

    const doc = new Document({
      sections: [{
        properties: {},
        children: docChildren
      }]
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, `${params.topic.replace(/\s+/g, '_')}_Academic_Draft.docx`);
    });
  };

  const exportToLatex = () => {
    if (!output) return;

    const cleanTitle = params.topic.replace(/[#&%$]/g, '\\$&');

    const latexHeader = `
\\documentclass[10pt, conference]{IEEEtran}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath, amssymb, amsfonts}
\\usepackage{graphicx}
\\usepackage{cite}

\\title{${cleanTitle}}
\\author{\\IEEEauthorblockN{Author Name 1, Author Name 2, Author Name 3} \\\\ 
\\IEEEauthorblockA{Department of Computer Engineering, M. S. Ramaiah University, India}}

\\begin{document}
\\maketitle
`;
    // Basic conversion logic
    const latexContent = output
      .replace(/# (.*)/g, '') // Title is in header
      .replace(/## (.*)/g, '\\section*{$1}')
      .replace(/^(\d\.\s+[A-Z\s]+)$/gm, '\\section{$1}')
      .replace(/^(\d\.\d\.\s+.*)$/gm, '\\subsection{$1}')
      .replace(/\*\*(.*)\*\*/g, '\\textbf{$1}')
      .replace(/\*(.*)\*/g, '\\textit{$1}')
      .replace(/%/g, '\\%')
      .replace(/&/g, '\\&');

    const latexFooter = `\n\\end{document}`;
    const fullLatex = latexHeader + latexContent + latexFooter;

    const blob = new Blob([fullLatex], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${params.topic.replace(/\s+/g, '_')}_Draft.tex`);
  };

  return (
    <div className="max-w-7xl mx-auto h-full flex gap-8 p-8 overflow-hidden">
      {/* Form Panel */}
      <div className="w-1/3 flex flex-col gap-6 overflow-auto pr-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold mb-1">Yazım Asistanı</h2>
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-lg w-fit">
            <i className="fa-solid fa-file-pdf text-primary text-[10px]"></i>
          </div>
        </div>

        <div className="bg-surface/50 border border-border p-4 rounded-xl text-[10px] text-gray-400 space-y-2">
          <p className="flex items-center gap-2"><i className="fa-solid fa-check text-green-500"></i> APA Formatında Atıflar</p>
          <p className="flex items-center gap-2"><i className="fa-solid fa-check text-green-500"></i> Sadece Atıf Yapılan Kaynaklar Listelenir</p>
          <p className="flex items-center gap-2"><i className="fa-solid fa-check text-green-500"></i> 4000+ Kelime Hedefli Derin Akademik Yazım</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Makale Başlığı</label>
            <input
              type="text"
              value={params.topic}
              onChange={(e) => setParams({ ...params, topic: e.target.value })}
              placeholder="örn: Automated Office Environment using Embedded Sensors"
              className="w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tez / Ana Fikir</label>
            <textarea
              value={params.thesis}
              onChange={(e) => setParams({ ...params, thesis: e.target.value })}
              rows={3}
              placeholder="Temel argüman ve kullanılan sensör/teknoloji nedir?"
              className="w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary resize-none text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hedef Kelime Sayısı</label>
            <select
              value={params.wordCount}
              onChange={(e) => setParams({ ...params, wordCount: e.target.value })}
              className="w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
            >
              <option value="2000">⚠️ 2,000 Kelime (Kısa Bildiri)</option>
              <option value="4000">✅ 4,000 Kelime (Standart Makale)</option>
              <option value="6000">🚀 6,000 Kelime (Derin Analiz)</option>
              <option value="8000">🔥 8,000 Kelime (Kapsamlı Tez Bölümü)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kapsam (Limitler)</label>
            <textarea
              value={params.scope}
              onChange={(e) => setParams({ ...params, scope: e.target.value })}
              rows={2}
              placeholder="Hangi sensörler veya protokoller (RFID, PIR vb.) kapsamda?"
              className="w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary resize-none text-sm"
            />
          </div>

          {/* Reference Selection UI - NotebookLM Style */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              📚 Kaynak Seç (Kitaplığımdan)
              <span className="text-[10px] normal-case text-yellow-400">● Zorunlu</span>
            </label>

            {savedPapers.length === 0 ? (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-xs text-red-400 flex items-center gap-2">
                  <i className="fa-solid fa-exclamation-triangle"></i>
                  Kitaplığınızda kaynak yok! Önce "Kitaplığım" sekmesinden PDF yükleyin.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <button
                    onClick={() => setSelectedPaperIds(
                      selectedPaperIds.length === savedPapers.length
                        ? []
                        : savedPapers.map(p => p.id)
                    )}
                    className="text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    {selectedPaperIds.length === savedPapers.length ? '❌ Tümünü Kaldır' : '✅ Tümünü Seç'}
                  </button>
                  <span className="text-[10px] text-gray-400">
                    Seçili: {selectedPaperIds.length}/{savedPapers.length}
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  {savedPapers.map(paper => {
                    const isSelected = selectedPaperIds.includes(paper.id);
                    const hasFullText = paper.fullText && paper.fullText.length > 0;

                    return (
                      <div
                        key={paper.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${isSelected
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-surface/30 hover:border-border/70'
                          }`}
                        onClick={() => {
                          setSelectedPaperIds(prev =>
                            prev.includes(paper.id)
                              ? prev.filter(id => id !== paper.id)
                              : [...prev, paper.id]
                          );
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => { }}
                            className="mt-1 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-200 leading tight mb-1">
                              {paper.title}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-[10px] text-gray-400">
                                {paper.authors.slice(0, 2).join(', ')}
                                {paper.authors.length > 2 && ' et al.'}
                              </p>
                              <span className="text-[10px] text-gray-500">•</span>
                              <p className="text-[10px] text-gray-400">{paper.year}</p>
                            </div>
                            {hasFullText ? (
                              <p className="text-[10px] text-green-400 mt-1 flex items-center gap-1">
                                <i className="fa-solid fa-check"></i>
                                Tam metin mevcut ({Math.round(paper.fullText!.length / 1000)}k karakter)
                              </p>
                            ) : (
                              <p className="text-[10px] text-yellow-400 mt-1 flex items-center gap-1">
                                <i className="fa-solid fa-exclamation-triangle"></i>
                                Sadece özet (tam metin yok)
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2 p-2 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-[10px] text-blue-300 flex items-center gap-2">
                    <i className="fa-solid fa-info-circle"></i>
                    <span>
                      <strong>NotebookLM Modu:</strong> AI sadece seçili kaynaklardan yazacak. Uydurma yok! 🔒
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>


          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Grafik / Tablo Ekle (Sınırsız)</label>
            <div className="space-y-2">
              {/* List Existing Files */}
              {chartFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between bg-surface/50 p-2 rounded-lg border border-border">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <i className="fa-solid fa-image text-primary text-xs"></i>
                    <span className="text-xs text-gray-300 truncate max-w-[150px]">{file.name}</span>
                  </div>
                  <button onClick={() => setChartFiles(chartFiles.filter((_, i) => i !== idx))} className="text-red-400 hover:text-red-500 px-2 transition-colors">
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              ))}

              {/* Upload New Button */}
              <label className="flex items-center justify-center gap-2 bg-surface/30 border border-border border-dashed rounded-xl p-3 cursor-pointer hover:bg-surface hover:border-primary/50 transition-all group">
                <div className="w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-colors">
                  <i className="fa-solid fa-plus text-[10px] text-gray-400 group-hover:text-white"></i>
                </div>
                <span className="text-xs text-gray-400 font-bold group-hover:text-gray-200">Yeni Grafik Yükle</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setChartFiles([...chartFiles, ...Array.from(e.target.files)]);
                    }
                  }}
                />
              </label>
            </div>
            {(chartFiles.length > 0) && !preferences.visionModel && (
              <p className="text-[10px] text-yellow-500">Uyarı: Görsel analizi için ayarlardan bir Vision model seçmelisiniz. Varsayılan (llama3.2-vision) denenecek.</p>
            )}
          </div>



          <button
            onClick={handleGenerate}
            disabled={isGenerating || !params.topic}
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${isGenerating || !params.topic ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-primary hover:scale-[1.02] active:scale-95 shadow-primary/20 shadow-xl'
              }`}
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Derin Akademik Yazım Devam Ediyor...</span>
              </div>
            ) : (
              <i className="fa-solid fa-wand-magic-sparkles"></i>
            )}
            {!isGenerating && (preferences.provider === 'Gemini' ? 'Gemini Pro ile Full Makale Yaz' : `Makale Yaz`)}
          </button>
        </div>
      </div>

      {/* Editor / Output Panel */}
      <div className="flex-1 bg-card border border-border rounded-3xl flex flex-col overflow-hidden shadow-2xl relative">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-card/50">
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-gray-300">IJRES Makale Önizleme</span>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">PROFESYONEL Q1 TASLAK</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(output);
                alert("Kopyalandı!");
              }}
              className="text-gray-400 hover:text-white p-2 transition-colors"
              title="Metni Kopyala"
            >
              <i className="fa-solid fa-copy"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-12 font-serif text-[15px] leading-relaxed scroll-smooth bg-white text-black">
          {output ? (
            <div className="max-w-3xl mx-auto whitespace-pre-wrap animate-in fade-in slide-in-from-bottom-4 duration-700">
              {output.split(/(\[FIGURE[_\s]?\d+\])/g).map((part, idx) => {
                const match = part.match(/\[FIGURE[_\s]?(\d+)\]/);
                if (match) {
                  const figIndex = parseInt(match[1]) - 1;
                  if (chartFiles[figIndex]) {
                    return (
                      <div key={idx} className="my-6 flex flex-col items-center">
                        <img
                          src={URL.createObjectURL(chartFiles[figIndex])}
                          alt={`Figure ${figIndex + 1}`}
                          className="max-w-full h-auto max-h-[400px] border border-gray-200 shadow-md rounded-lg"
                        />
                        <span className="text-xs text-black/60 italic mt-2 font-bold">Figure {figIndex + 1}: {chartFiles[figIndex].name}</span>
                      </div>
                    );
                  }
                }
                return <span key={idx}>{part}</span>;
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4 font-sans">
              <div className="w-24 h-24 bg-surface rounded-3xl flex items-center justify-center border border-border rotate-3 shadow-2xl">
                <i className="fa-solid fa-file-lines text-4xl text-primary"></i>
              </div>
              <p className="text-center max-w-xs text-sm font-medium">
                Yüksek kaliteli sonuç için model 4000+ kelime hedefli yazacaktır.
              </p>
            </div>
          )}
        </div>

        {output && (
          <div className="p-4 border-t border-border bg-card/80 flex justify-end gap-3">
            <button
              onClick={exportToLatex}
              className="px-4 py-2 border border-border rounded-lg text-xs hover:bg-surface transition-colors font-bold text-gray-300 flex items-center gap-2"
            >
              <i className="fa-solid fa-code"></i> LaTeX Olarak Kaydet
            </button>
            <button
              onClick={exportToDocx}
              className="px-6 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center gap-2"
            >
              <i className="fa-solid fa-file-word"></i> DOCX Olarak Kaydet
            </button>
          </div>
        )}
      </div>
    </div >
  );
};
