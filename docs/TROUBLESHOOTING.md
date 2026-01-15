# 📕 Troubleshooting Guide

> Sorun Giderme Rehberi - Local Elicit Academic Station

## Yaygın Sorunlar ve Çözümleri

### 1. PDF Yükleme Sorunları

#### Sorun: "PayloadTooLargeError: request entity too large"

**Neden**: Server body size limiti aşılmış

**Çözüm**:
```bash
# Terminali durdurun (Ctrl+C)
npm run dev
# Yeniden başlatın - server.js otomatik yüklenecek
```

**Kontrol**:
```javascript
// server.js dosyasında olmalı:
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
```

---

#### Sorun: PDF metni çıkarılamıyor

**Belirtiler**: Console'da `[PDF.js] FAILED` mesajı

**Olası Nedenler**:
- Scanned PDF (OCR gerekli)
- Şifreli PDF
- Corrupt PDF dosyası

**Çözüm**:
```bash
# 1. Console'u açın (F12)
# 2. Detaylı hata mesajını görün
# 3. Farklı bir PDF deneyin
# 4. PDF'i Adobe Reader ile kontrol edin
```

---

### 2. Backend Bağlantı Sorunları

#### Sorun: "Failed to fetch" hatası

**Neden**: Backend servisi çalışmıyor

**Çözüm**:
```bash
# 1. Terminal kontrolü
# Her iki servis de çalışmalı:
[0] VITE v6.4.1  ready in 120 ms
[1] Server running on http://localhost:3001

# 2. Eğer sadece Vite çalışıyorsa:
# Ctrl+C ile durdurun
npm run dev
```

---

#### Sorun: CORS hatası

**Belirtiler**: Console'da CORS policy mesajı

**Çözüm**:
```javascript
// server.js dosyası kontrol edin:
app.use(cors());

// Eğer yoksa ekleyin:
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

### 3. Ollama Sorunları

#### Sorun: "Connection refused" veya timeout

**Neden**: Ollama servisi çalışmıyor

**Çözüm**:
```bash
# 1. Ollama kurulu mu?
ollama --version

# 2. Servis çalışıyor mu?
ollama list

# 3. Servisi başlatın
ollama serve

# 4. Model indirilmiş mi?
ollama pull command-r7b
ollama pull llama3.2-vision
```

**Test**:
```bash
curl http://localhost:11434/api/tags
# {"models":[...]} yanıtı almalısınız
```

---

#### Sorun: Model çok yavaş

**Çözüm**:
- GPU kullanımını kontrol edin
- Model boyutunu küçültün
- Context window'u azaltın

```typescript
// Daha hızlı parametreler:
options: {
  num_ctx: 8192,      // Varsayılan: 32768
  num_predict: 2048   // Varsayılan: 8192
}
```

---

### 4. IndexedDB Sorunları

#### Sorun: "QuotaExceededError"

**Neden**: Browser storage limiti aşıldı

**Çözüm**:
```javascript
// 1. Eski verileri temizleyin
await db.papers.clear();

// 2. Browser cache'i temizleyin
// Chrome: Settings → Privacy → Clear browsing data
```

**Safari Kullanıcıları**:
- Safari'de IndexedDB limiti 500MB
- Çözüm: Chrome veya Firefox kullanın

---

### 5. PDF Preview Sorunları

#### Sorun: Modal sürekli yenileniyor

**Neden**: Blob URL her render'da yeniden oluşuyor

**Kontrol**: `useMemo` kullanıldığından emin olun
```typescript
const previewUrl = useMemo(() => {
  if (!previewPaper) return null;
  if (previewPaper.url) return previewPaper.url;
  if (previewPaper.fileBlob) {
    return URL.createObjectURL(previewPaper.fileBlob);
  }
  return null;
}, [previewPaper]);
```

---

### 6. Build Sorunları

#### Sorun: "npm run dev" başlamıyor

**Çözüm**:
```bash
# 1. node_modules'ü temizleyin
rm -rf node_modules
rm package-lock.json

# 2. Yeniden yükleyin
npm install

# 3. Cache'i temizleyin
npm cache clean --force
```

---

#### Sorun: TypeScript hataları

```bash
# TypeScript versiyonunu kontrol edin
npm list typescript

# Gerekirse güncelleyin
npm install typescript@~5.8.2
```

---

### 7. Performance Sorunları

#### Sorun: UI yavaş

**Optimizasyonlar**:
```typescript
// 1. Memoization
const MemoizedComponent = React.memo(Component);

// 2. Virtual scrolling
import { FixedSizeList } from 'react-window';

// 3. Lazy loading
const Component = lazy(() => import('./Component'));
```

---

### 8. Memory Sorunları

#### Sorun: "Out of memory" hatası

**Çözüm**:
```bash
# Node memory limit'i artırın
NODE_OPTIONS=--max-old-space-size=4096 npm run dev
```

**PDF Processing**:
```typescript
// Chunk size'ı azaltın
const CHUNK_SIZE = 3; // Varsayılan: 5
```

---

## Debug Mod

```typescript
// localStorage'da debug'ı aktifleştirin
localStorage.setItem('DEBUG', 'true');

// Console'da detaylı loglar göreceksiniz:
[DEBUG] PDF extraction started
[DEBUG] Uploaded to server
[DEBUG] Text saved
```

---

## Log Kontrolü

### Frontend Logs
```bash
# Browser Console (F12)
# Şunları görmeli:
[UPLOAD] Starting upload...
[UPLOAD] SUCCESS: http://localhost:3001/assets/file.pdf
[PDF.js] Processing pages 1-5...
[TEXT] SUCCESS: TXT file saved
```

### Backend Logs
```bash
# Terminal'de görmeli:
[SERVER] POST /api/upload
[SERVER] File uploaded: research.pdf
[SERVER] POST /api/save-text
[SERVER] Text saved: research.txt
```

---

## İletişim

Çözülmeyen sorunlar için:
- GitHub Issues: [Create Issue](https://github.com/...)
- Email: support@example.com
- Discord: [Join Server](https://discord.gg/...)

---

**Son Güncelleme**: 2026-01-14
