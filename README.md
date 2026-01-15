# 🎓 Local Elicit Academic Station

<div align="center">

![Version](https://img.shields.io/badge/version-0.0.0-blue.svg)
![License](https://img.shields.io/badge/license-Academic-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.2.3-61dafb.svg)

**AI Destekli Akademik Araştırma ve Yazım Platformu**

[Özellikler](#-özellikler) • [Hızlı Başlangıç](#-hızlı-başlangıç) • [Dokümantasyon](#-dokümantasyon) • [Destek](#-destek)

</div>

---

## 📸 Ekran Görüntüleri

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/search-workspace.png" alt="Arama Workspace" />
      <p align="center"><b>Arama Workspace</b><br/>250M+ makale arasında gelişmiş arama</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/library-workspace.png" alt="Kitaplığım Workspace" />
      <p align="center"><b>Kitaplığım</b><br/>PDF yükleme ve metin çıkarma</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/writing-assistant.png" alt="Yazım Asistanı" />
      <p align="center"><b>Yazım Asistanı</b><br/>AI ile otomatik taslak oluşturma</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/output-preview.png" alt="Çıktı Önizleme" />
      <p align="center"><b>Çıktı Önizleme</b><br/>LaTeX ve DOCX export</p>
    </td>
  </tr>
</table>

> 💡 **Not**: Ekran görüntüleri `docs/screenshots/` klasörüne eklenmelidir

---

## 🎯 Ne Yapar?

Local Elicit Academic Station, akademik araştırma sürecinizi baştan sona otomatikleştiren bir masaüstü uygulamasıdır:

```mermaid
graph LR
    A[🔍 Makale Ara] --> B[📚 PDF Yükle]
    B --> C[🤖 AI Analiz]
    C --> D[✍️ Taslak Oluştur]
    D --> E[📄 Export]
    
    style A fill:#4CAF50
    style B fill:#2196F3
    style C fill:#FF9800
    style D fill:#9C27B0
    style E fill:#F44336
```

### Temel Yetenekler

| 🔍 Arama | 📚 Kütüphane | ✍️ Yazım | 📊 Analiz |
|---------|------------|---------|----------|
| 250M+ makale | PDF upload | AI taslak | Chart analizi |
| Gelişmiş filtre | Text extraction | APA 7 format | Vision model |
| OpenAlex API | Dual storage | 4+ sayfa | Figure embedding |

---

## 🚀 Hızlı Başlangıç

### 📋 Ön Gereksinimler

```bash
# 1. Node.js ve npm kontrolü
node --version  # v18.0.0 veya üzeri olmalı
npm --version   # v9.0.0 veya üzeri olmalı

# 2. Ollama kurulumu (önerilen)
# macOS/Linux:
curl -fsSL https://ollama.com/install.sh | sh

# Windows:
# https://ollama.com/download adresinden indirin
```

### ⚡ 5 Dakikada Kurulum

```bash
# 1. Projeyi klonlayın
git clone <repository-url>
cd local-elicit-academic-station

# 2. Bağımlılıkları yükleyin
npm install

# 3. Ollama modellerini indirin (7-10 dakika)
ollama pull command-r7b
ollama pull llama3.2-vision

# 4. Uygulamayı başlatın
npm run dev
```

Tarayıcınızda otomatik olarak `http://localhost:3000` açılacaktır! 🎉

### 🎬 İlk Kullanım (1 Dakika)

1. **Makale Arayın**: Arama tab'inde "machine learning" yazın → **Ara**
2. **Kaydedin**: İlk sonucu **Kaydet** butonu ile kaydedin
3. **PDF Yükleyin**: Kitaplığım tab'inde **Makaleleri Yükle** ile bir PDF seçin
4. **Taslak Oluşturun**: Yazım Asistanı tab'inde kaydettiğiniz makaleyi seçin → **Taslak Oluştur**

---

## ✨ Özellikler

### 🔍 1. Arama Workspace

<details>
<summary><b>OpenAlex Entegrasyonu</b> - 250+ milyon akademik makaleye erişim</summary>

#### Gelişmiş Filtreleme
```typescript
interface SearchFilters {
  yearRange: [number, number];    // 1900-2025
  minCitations: number;            // Minimum atıf sayısı
  sortBy: 'relevance' | 'cited_by_count' | 'publication_date';
  perPage: 10 | 25 | 50;
}
```

#### Desteklenen Arama Türleri
- **Tam metin arama**: Tüm içerikte arama
- **Başlık araması**: Sadece başlıklarda
- **Yazar araması**: Yazar isimlerine göre
- **DOI araması**: Direkt DOI ile erişim

#### Metadata Bilgileri
- ✅ DOI ve URL
- ✅ Yazarlar ve bağlantılar
- ✅ Yayın yılı
- ✅ Atıf sayısı
- ✅ Açık erişim durumu
- ✅ Özet (abstract)

</details>

### 📚 2. Kitaplığım Workspace

<details>
<summary><b>PDF Yönetimi</b> - Gelişmiş PDF işleme ve depolama sistemi</summary>

#### Dual Storage Architecture

```
┌─────────────────────────────────────┐
│  Client (Browser)                   │
├─────────────────────────────────────┤
│  IndexedDB (Dexie)                  │
│  ├─ Metadata                        │
│  ├─ Binary Blob (fallback)          │
│  └─ Full Text                       │
└─────────────────────────────────────┘
           ⬇️ HTTP POST
┌─────────────────────────────────────┐
│  Server (Node.js + Express)         │
├─────────────────────────────────────┤
│  Physical Storage                   │
│  assets/                            │
│  ├─ paper.pdf  (original)           │
│  └─ paper.txt  (extracted)          │
└─────────────────────────────────────┘
```

#### PDF Text Extraction (pdfjs-dist)

**Özellikler**:
- ✅ 60+ sayfalık PDF desteği
- ✅ Sayfa bazında chunk processing
- ✅ Memory-efficient (5 sayfa batches)
- ✅ Progress logging
- ✅ Error recovery (tek sayfa hatası tüm işlemi durdurmaz)
- ✅ UTF-8 encoding

**Limitler**:
- ❌ Scanned PDF'ler (OCR yok)
- ❌ Encrypted PDF'ler
- ⚠️ Tablolar ve formüller düz metin olarak çıkarılır

#### Console Output Örneği
```
[UPLOAD] Starting upload of research_paper.pdf to backend...
[UPLOAD] SUCCESS: http://localhost:3001/assets/research_paper.pdf
[PDF.js] Starting extraction for research_paper.pdf (5.67 MB)
[PDF.js] PDF parsed successfully, 45 pages
[PDF.js] Processing pages 1-5...
[PDF.js] Extracted text from page 1: 1245 chars
[PDF.js] Extracted text from page 2: 1567 chars
...
[PDF.js] Processing pages 41-45...
[PDF.js] COMPLETE: Extracted 45/45 pages, 98542 characters
[TEXT] Saving TXT file: research_paper.txt
[TEXT] SUCCESS: TXT file saved at http://localhost:3001/assets/research_paper.txt
[DB] Paper saved to IndexedDB with ID: abc-123-def
```

</details>

### ✍️ 3. Yazım Asistanı Workspace

<details>
<summary><b>AI-Powered Draft Generation</b> - Akademik taslak oluşturma motoru</summary>

#### Desteklenen AI Modelleri

| Model | Boyut | RAM | Kullanım |
|-------|-------|-----|----------|
| command-r7b | 5GB | 9GB | Text generation |
| llama3.2-vision | 4GB | 7GB | Chart analysis |
| Gemini Pro | - | - | Fallback/alternative |

#### Prompt Engineering

```typescript
const academicPrompt = `
You are a Senior Academic Researcher writing a scholarly paper.

CONSTRAINTS:
- Use ONLY information from provided references
- NO hallucinations or fabricated data
- Minimum 4 pages (2500+ words)
- APA 7th edition citation style
- Academic tone and vocabulary

STRUCTURE:
1. Title and Authors
2. Abstract (200-250 words)
3. Introduction (8+ paragraphs)
4. Literature Review
5. Methodology
6. Results & Discussion
7. Conclusion
8. References

REFERENCES PROVIDED:
${references.map(r => r.fullText.slice(0, 1000)).join('\n\n')}

TOPIC: ${topic}
THESIS: ${thesis}
SCOPE: ${scope}
`;
```

#### Chart/Figure Analysis

**Vision Model Pipeline**:
```
User Upload (PNG/JPEG/WebP)
    ⬇️
Base64 Encoding
    ⬇️
llama3.2-vision API
    ⬇️
Chart Interpretation
    ⬇️
Placeholder: [FIGURE_1]
    ⬇️
Integrated into Draft
```

**Örnek Chart Analysis**:
```
Input: Bar chart image
Output: "Figure 1 illustrates the comparative performance metrics 
         across three machine learning algorithms. The Random Forest 
         classifier achieved the highest accuracy at 94.3%, followed 
         by Gradient Boosting at 91.7% and Logistic Regression at 
         87.2%. This indicates..."
```

#### Export Formats

**1. LaTeX (.tex)**
```latex
\documentclass[12pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{cite}

\title{Your Paper Title}
\author{Author Names}
\date{\today}

\begin{document}
\maketitle
\begin{abstract}
...
\end{abstract}
...
\end{document}
```

**2. Microsoft Word (.docx)**
- Heading styles (Heading 1, 2, 3)
- Times New Roman 12pt
- Double spacing
- 1-inch margins
- Automatic page numbers

</details>

---

## 🏗️ Mimari

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                     │
├─────────────────────────────────────────────────────────┤
│  Components                                             │
│  ├─ AramaWorkspace.tsx       (Search UI)               │
│  ├─ KitapligimWorkspace.tsx  (Library UI)              │
│  ├─ YazimAsistaniWorkspace.tsx (Writing UI)            │
│  └─ ChartGenerator.tsx       (Chart UI - WIP)          │
├─────────────────────────────────────────────────────────┤
│  Services                                               │
│  ├─ paperService.ts          (OpenAlex API)            │
│  ├─ ollamaService.ts         (Ollama API)              │
│  ├─ geminiService.ts         (Gemini API)              │
│  └─ utils.ts                 (PDF extraction)          │
├─────────────────────────────────────────────────────────┤
│  State Management (Zustand)                            │
│  └─ useStore.ts              (Global state)            │
├─────────────────────────────────────────────────────────┤
│  Database (IndexedDB via Dexie)                        │
│  └─ db.ts                    (Schema & operations)     │
└─────────────────────────────────────────────────────────┘
                           ⬇️ HTTP
┌─────────────────────────────────────────────────────────┐
│                 BACKEND (Node.js + Express)             │
├─────────────────────────────────────────────────────────┤
│  Endpoints                                              │
│  ├─ POST /api/upload         (File upload)             │
│  ├─ POST /api/save-text      (Text save)               │
│  ├─ DELETE /api/delete/:name (File delete)             │
│  ├─ GET /api/files           (List files)              │
│  └─ GET /assets/*            (Static serve)            │
├─────────────────────────────────────────────────────────┤
│  Storage                                                │
│  └─ assets/                  (PDF + TXT files)         │
└─────────────────────────────────────────────────────────┘
```

### Data Flow: PDF Upload

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    participant DB as IndexedDB
    participant FS as File System
    
    U->>C: Upload PDF
    C->>C: pdfjs-dist extraction
    C->>S: POST /api/upload (PDF)
    S->>FS: Save to assets/paper.pdf
    S-->>C: URL response
    C->>S: POST /api/save-text (TXT)
    S->>FS: Save to assets/paper.txt
    S-->>C: Success response
    C->>DB: Save metadata + text
    DB-->>C: Confirmation
    C->>U: Update UI
```

### Tech Stack Deep Dive

#### Frontend
```json
{
  "framework": "React 19.2.3",
  "language": "TypeScript 5.8.2",
  "bundler": "Vite 6.2.0",
  "stateManagement": "Zustand 5.0.9",
  "database": "Dexie 4.2.1 (IndexedDB)",
  "pdfProcessing": "pdfjs-dist 5.4.530",
  "documentGeneration": "docx 9.1.1",
  "charts": "recharts 3.6.0",
  "styling": "CSS Modules"
}
```

#### Backend
```json
{
  "runtime": "Node.js 18+",
  "framework": "Express 5.2.1",
  "fileUpload": "Multer 2.0.2",
  "cors": "CORS 2.8.5",
  "processManager": "Concurrently 9.2.1"
}
```

#### AI Services
```json
{
  "localModels": "Ollama (command-r7b, llama3.2-vision)",
  "cloudAPI": "Google Gemini API",
  "imageProcessing": "Base64 encoding",
  "contextWindow": "32k tokens (Ollama)"
}
```

---

## 📚 Dokümantasyon

### Detaylı Rehberler

- 📖 [Development Guide](docs/DEVELOPMENT_GUIDE.md) - Geliştiriciler için
- 📘 [User Manual](docs/USER_MANUAL.md) - Son kullanıcılar için
- 📙 [API Documentation](docs/API_DOCUMENTATION.md) - API referansı
- 📕 [Troubleshooting](docs/TROUBLESHOOTING.md) - Sorun giderme

### Video Kaynaklar

- 🎥 [Kurulum Videosu](https://youtube.com/demo) _(yakında)_
- 🎥 [Kullanım Rehberi](https://youtube.com/tutorial) _(yakında)_
- 🎥 [AI Model Setup](https://youtube.com/ai-setup) _(yakında)_

---

## 🔧 Konfigürasyon

### Environment Variables

`.env.local` dosyası oluşturun:

```env
# Gemini API (opsiyonel - sadece Gemini kullanıyorsanız)
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration (varsayılan değerler)
VITE_PORT=3000
SERVER_PORT=3001

# Ollama Configuration (varsayılan değerler)
OLLAMA_HOST=http://localhost:11434
OLLAMA_TEXT_MODEL=command-r7b
OLLAMA_VISION_MODEL=llama3.2-vision

# File Upload Limits
MAX_FILE_SIZE=52428800  # 50MB in bytes
```

### Server Configuration

`server.js` dosyasında özelleştirilebilir:

```javascript
const config = {
  port: process.env.SERVER_PORT || 3001,
  uploadDir: 'assets',
  maxFileSize: 50 * 1024 * 1024, // 50MB
  allowedExtensions: ['.pdf', '.txt'],
  cors: {
    origin: 'http://localhost:3000',
    credentials: true
  }
};
```

---

## 🧪 Testing

```bash
# Unit tests (yakında)
npm run test

# E2E tests (yakında)
npm run test:e2e

# Coverage report (yakında)
npm run test:coverage
```

---

## � Production Build

```bash
# Frontend build
npm run build

# Preview production build
npm run preview

# Build + Start server
npm run build && npm run server
```

**Output**:
- `dist/` - Frontend static files
- `server.js` - Backend server
- `assets/` - User uploaded files

---

## 🐛 Bilinen Sorunlar

- [ ] Safari'de IndexedDB 500MB limiti
- [ ] Scanned PDF'lerde text extraction çalışmıyor
- [ ] Çok büyük PDF'lerde (100MB+) memory hatası
- [ ] Chart embedding henüz tamamlanmadı
- [x] ~~PDF preview modal sürekli yenileniyor~~ (düzeltildi: useMemo)
- [x] ~~PayloadTooLarge hatası~~ (düzeltildi: 50MB limit)

---

## 🗺️ Roadmap

### v0.1.0 (Q1 2025)
- [ ] Multi-chart support
- [ ] Figure embedding in exports
- [ ] Search history
- [ ] Dark mode

### v0.2.0 (Q2 2025)
- [ ] OCR support (scanned PDFs)
- [ ] Collaborative features
- [ ] Cloud backup
- [ ] Mobile responsive

### v1.0.0 (Q3 2025)
- [ ] Production ready
- [ ] Docker support
- [ ] Advanced analytics
- [ ] Citation manager

---

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını okuyun.

### Katkı Türleri

- 🐛 Bug reports
- ✨ Feature requests
- 📝 Documentation improvements
- 🔧 Code contributions

---

## 📄 Lisans

Bu proje akademik ve eğitim amaçlı kullanım içindir.

---

## 🙏 Teşekkürler

- [OpenAlex](https://openalex.org/) - Açık erişim akademik veri
- [Ollama](https://ollama.com/) - Yerel AI modelleri
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF parsing
- [React](https://react.dev/) - UI framework

---

## 📞 Destek

Sorularınız için:

- 📧 Email: support@example.com _(yakında)_
- 💬 Discord: [Join Server](https://discord.gg/example) _(yakında)_
- 🐦 Twitter: [@example](https://twitter.com/example) _(yakında)_
- 📖 Docs: [Documentation](docs/)

---

<div align="center">

**[⬆ Başa Dön](#-local-elicit-academic-station)**

Made with ❤️ by AI + Human Collaboration

</div>
