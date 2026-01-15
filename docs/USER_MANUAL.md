# 📘 Kullanıcı Kılavuzu

> Local Elicit Academic Station - Detaylı Kullanım Rehberi

## İçindekiler

1. [Giriş](#1-giriş)
2. [İlk Kurulum](#2-ilk-kurulum)
3. [Arayüz Genel Bakış](#3-arayüz-genel-bakış)
4. [Arama Workspace](#4-arama-workspace)
5. [Kitaplığım Workspace](#5-kitaplığım-workspace)
6. [Yazım Asistanı Workspace](#6-yazım-asistanı-workspace)
7. [Sık Sorulan Sorular](#7-sık-sorulan-sorular)
8. [İpuçları ve Püf Noktaları](#8-ipuçları-ve-püf-noktaları)
9. [Sorun Giderme](#9-sorun-giderme)

---

## 1. Giriş

### 1.1 Local Elicit Academic Station Nedir?

Local Elicit Academic Station, akademik araştırma sürecinizi kolaylaştırmak için tasarlanmış yapay zeka destekli bir masaüstü uygulamasıdır. Uygulama ile:

✅ **250+ milyon akademik makale** arasında arama yapabilir
✅ **PDF makalelerinizi** yükleyip metinlerini otomatik çıkarabilir
✅ **Yapay zeka** ile akademik taslaklar oluşturabilir
✅ **LaTeX veya Word** formatında çıktı alabilirsiniz

### 1.2 Kimler İçin?

- 🎓 **Lisans ve Lisansüstü Öğrenciler**: Tez ve proje ödevleri için
- 🔬 **Araştırmacılar**: Literatür taraması ve makale yazımı için
- 👨🏫 **Akademisyenler**: Yayın hazırlama sürecini hızlandırmak için
- 📚 **Kütüphaneciler**: Akademik kaynak yönetimi için

### 1.3 Sistem Gereksinimleri

| Bileşen | Minimum | Önerilen |
|---------|---------|----------|
| **İşletim Sistemi** | Windows 10, macOS 11, Linux | Windows 11, macOS 13+ |
| **RAM** | 8 GB | 16 GB+ |
| **Disk Alanı** | 20 GB | 50 GB+ |
| **İşlemci** | Intel i5 / AMD Ryzen 5 | Intel i7 / AMD Ryzen 7 |
| **İnternet** | Gerekli | Hızlı bağlantı önerilir |

---

## 2. İlk Kurulum

### 2.1 Uygulamayı İndirin

```bash
# 1. Repository'yi klonlayın
git clone <repository-url>
cd local-elicit-academic-station

# 2. Bağımlılıkları yükleyin (5-10 dakika)
npm install
```

### 2.2 Ollama Kurulumu

Ollama, yapay zeka modellerini çalıştırmak için gereklidir.

#### Windows
1. https://ollama.com/download adresine gidin
2. Windows installer'ı indirin
3. Kurulum dosyasını çalıştırın
4. Komut satırını açın ve şunu yazın:
   ```bash
   ollama pull command-r7b
   ollama pull llama3.2-vision
   ```

#### macOS
```bash
# Homebrew ile kurulum
brew install ollama

# Modelleri indirin
ollama pull command-r7b
ollama pull llama3.2-vision
```

#### Linux
```bash
# Kurulum script'ini çalıştırın
curl -fsSL https://ollama.com/install.sh | sh

# Modelleri indirin
ollama pull command-r7b
ollama pull llama3.2-vision
```

### 2.3 Uygulamayı Başlatın

```bash
npm run dev
```

Tarayıcınızda otomatik olarak `http://localhost:3000` açılacaktır.

> 💡 **İpucu**: İlk başlatmada Ollama modellerinin indirilmesi 5-15 dakika sürebilir.

---

## 3. Arayüz Genel Bakış

### 3.1 Ana Ekran

```
┌─────────────────────────────────────────────────────┐
│  🎓 Local Elicit Academic Station                   │
├─────────────────────────────────────────────────────┤
│  [Arama] [Kitaplığım] [Yazım Asistanı]             │
├─────────────────────────────────────────────────────┤
│                                                     │
│             Workspace İçeriği                       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### 3.2 Üst Menü

- **Arama**: OpenAlex'te makale arama
- **Kitaplığım**: PDF yükleme ve kütüphane yönetimi
- **Yazım Asistanı**: AI ile taslak oluşturma

### 3.3 Klavye Kısayolları

| Kısayol | İşlev |
|---------|-------|
| `Ctrl + S` | Makale kaydet |
| `Ctrl + F` | Arama çubuğuna odaklan |
| `Esc` | Modal kapat |
| `Ctrl + Enter` | Taslak oluştur |

---

## 4. Arama Workspace

### 4.1 Temel Arama

1. **Arama** sekmesine tıklayın
2. Arama kutusuna teriminizi girin:
   - Örnek: "machine learning in healthcare"
   - Türkçe veya İngilizce anahtar kelimeler kullanabilirsiniz
3. **Ara** butonuna tıklayın

### 4.2 Gelişmiş Filtreleme

#### Yıl Aralığı
```
[1900] ──────●────────── [2025]
```
- Sol ve sağ kaydırıcıları kullanarak yıl aralığını daraltın
- Örnek: Sadece 2020-2024 arası makaleleri görmek için

#### Minimum Atıf Sayısı
```
Minimum Atıf: [  0  ] 📚
```
- Yüksek etkili makaleleri filtrelemek için kullanın
- Örnek: 50+ atıf alan makaleleri görmek için "50" yazın

#### Sıralama
- **İlgili**: Arama terimiyle en alakalı sonuçlar
- **En Çok Atıf Alan**: En yüksek atıf sayısına sahip makaleler
- **En Yeni**: En son yayınlanan makaleler

#### Sayfa Başına Sonuç
- **10**: Hızlı tarama için
- **25**: Dengeli görünüm (önerilen)
- **50**: Detaylı inceleme için

### 4.3 Arama Sonuçlarını İnceleme

Her makale kartında şunlar görünür:

```
┌────────────────────────────────────────────┐
│ 📄 Paper Title Here                        │
│ ✍️ Author1, Author2, Author3               │
│ 📅 2024  📚 150 citations                  │
│ ─────────────────────────────────────────  │
│ Abstract: Lorem ipsum dolor sit amet...    │
│                                            │
│ [🔗 DOI Linki] [💾 Kaydet]                 │
└────────────────────────────────────────────┘
```

### 4.4 Makale Kaydetme

1. İlginizi çeken makaleyi bulun
2. **Kaydet** butonuna tıklayın
3. Makale otomatik olarak **Kitaplığım**'a eklenir
4. Sağ üstte "Makale kaydedildi" bildirimi görünür

> ⚠️ **Dikkat**: OpenAlex'ten kaydedilen makaleler sadece metadata içerir. Tam metin için PDF yüklemeniz gerekir.

---

## 5. Kitaplığım Workspace

### 5.1 PDF Yükleme

#### Adım 1: Dosya Seçimi
1. **Kitaplığım** sekmesine gidin
2. **Makaleleri Yükle (PDF)** butonuna tıklayın
3. Bilgisayarınızdan bir veya birden fazla PDF seçin

#### Adım 2: Otomatik İşlemler
Yükleme başladığında sistem otomatik olarak:
- ✅ PDF'i sunucuya yükler (`assets/` klasörü)
- ✅ PDF'ten metni çıkarır (sayfa sayfa)
- ✅ `.txt` dosyası oluşturur
- ✅ Veritabanına kaydeder

#### Adım 3: İlerleme Takibi
```
[UPLOAD] Starting upload of paper.pdf...
[PDF.js] Parsing PDF (45 pages)...
[PDF.js] Processing pages 1-5... ✅
[PDF.js] Processing pages 6-10... ✅
...
[PDF.js] COMPLETE: 45/45 pages extracted
```

### 5.2 PDF Önizleme

1. Kitaplığınızdaki herhangi bir makaleye tıklayın
2. **İncele** butonuna tıklayın
3. Modal pencerede PDF önizlemesi görünür
4. Kapatmak için `X` veya `Esc` tuşuna basın

### 5.3 Kütüphane Yönetimi

#### Tek Makale Silme
1. Makale kartının üzerindeki **🗑️ Sil** butonuna tıklayın
2. Onay sorusuna "Evet" deyin
3. Makale ve ilgili tüm dosyalar silinir

#### Toplu Silme
1. **Tümünü Sil** butonuna tıklayın
2. Onay sorusuna "Evet" deyin
3. Tüm makaleler ve dosyalar temizlenir

> ⚠️ **Uyarı**: Silme işlemi geri alınamaz!

### 5.4 Text Extraction Detayları

#### Başarılı Çıkarma
```
✅ paper.pdf → paper.txt
   - 45 sayfa işlendi
   - 98,542 karakter çıkarıldı
   - Tam metin kullanıma hazır
```

#### Başarısız Çıkarma
```
❌ paper.pdf → İşlem başarısız
   - Sebep: Şifreli PDF
   - Çözüm: Şifreyi kaldırın veya OCR kullanın
```

**Desteklenen PDF Türleri**:
- ✅ Selectable text (normal PDF'ler)
- ✅ Dijital olarak oluşturulmuş PDF'ler
- ❌ Taranmış (scanned) PDF'ler
- ❌ Şifreli PDF'ler
- ❌ Bozuk PDF'ler

---

## 6. Yazım Asistanı Workspace

### 6.1 Taslak Oluşturma Süreci

```mermaid
graph LR
    A[Konu Gir] --> B[Referans Seç]
    B --> C[Grafik Ekle]
    C --> D[AI Oluştur]
    D --> E[Önizle]
    E --> F[Export]
```

### 6.2 Adım Adım Rehber

#### Adım 1: Konu Bilgileri

```
┌─────────────────────────────────────┐
│ Konu                                │
│ ┌─────────────────────────────────┐ │
│ │ Blockchain in Healthcare        │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Tez Cümlesi                         │
│ ┌─────────────────────────────────┐ │
│ │ Decentralized systems improve   │ │
│ │ data security and privacy       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Kapsam/Odak                         │
│ ┌─────────────────────────────────┐ │
│ │ Technical analysis with real-   │ │
│ │ world case studies              │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

**İpuçları**:
- **Konu**: Net ve spesifik olun (örn: "AI" yerine "AI in Medical Diagnosis")
- **Tez**: Ana argümanınızı tek cümlede özetleyin
- **Kapsam**: Hangi yönlere odaklanacağınızı belirtin

#### Adım 2: Referans Seçimi

```
┌─────────────────────────────────────┐
│ Kayıtlı Makalelerden Seç            │
│                                     │
│ ☑️ Paper 1 (Smith et al., 2023)    │
│ ☑️ Paper 2 (Johnson et al., 2022)  │
│ ☐ Paper 3 (Lee et al., 2021)       │
│ ☑️ Paper 4 (Garcia et al., 2024)   │
│                                     │
│ [Tümünü Seç] Seçili: 3/4           │
└─────────────────────────────────────┘
```

**Öneriler**:
- Minimum 3-5 makale seçin
- Farklı perspektifler sunun
- Güncel kaynakları tercih edin (son 5 yıl)
- Sadece full text'i olan makaleleri seçin

#### Adım 3: Grafik/Chart Ekleme (Opsiyonel)

```
┌─────────────────────────────────────┐
│ Grafik Ekle                         │
│                                     │
│ [📤 Dosya Seç] chart.png           │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │   📊 Bar Chart Preview          │ │
│ │   [Image thumbnail]             │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Analiz: AI vision model chart'ı    │
│ otomatik analiz edecek              │
└─────────────────────────────────────┘
```

**Desteklenen Formatlar**:
- PNG (.png)
- JPEG/JPG (.jpg, .jpeg)
- WebP (.webp)

**Maksimum Boyut**: 10MB

#### Adım 4: Taslak Oluşturma

1. **Taslak Oluştur** butonuna tıklayın
2. AI işleme başlar (1-3 dakika)

```
⏳ Taslak oluşturuluyor...
├─ Referanslar analiz ediliyor...  ✅
├─ Grafik yorumlanıyor...         ✅
├─ İçerik üretiliyor...           🔄
└─ Formatlanıyor...               ⏸️
```

3. İşlem tamamlandığında önizleme görünür

#### Adım 5: Önizleme ve Düzenleme

```
┌─────────────────────────────────────┐
│ TASLAK ÖNİZLEME                     │
├─────────────────────────────────────┤
│                                     │
│ # Title of Paper                    │
│                                     │
│ ## Abstract                         │
│ This paper explores...              │
│                                     │
│ ## Introduction                     │
│ In recent years...                  │
│                                     │
│ [FIGURE_1] Bar chart shows...       │
│                                     │
│ ...                                 │
│                                     │
│ ## References                       │
│ Smith, J. (2023). Title...          │
└─────────────────────────────────────┘
```

**Önizleme Özellikleri**:
- Markdown formatında görüntüleme
- Referans kontrolü
- Figure placeholder'ları
- Kelime sayısı göstergesi

### 6.3 Export İşlemleri

#### LaTeX Export (.tex)

```latex
\documentclass[12pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage{graphicx}
\usepackage{cite}

\title{Your Paper Title}
\author{Author Names}

\begin{document}
\maketitle

\begin{abstract}
Your abstract here...
\end{abstract}

\section{Introduction}
...
\end{document}
```

**Kullanım**:
1. **LaTeX İndir** butonuna tıklayın
2. `draft.tex` dosyası indirilir
3. Overleaf veya TexStudio'da açın
4. Derleyin ve PDF oluşturun

#### Word Export (.docx)

```
📄 draft.docx
├─ Styles: Heading 1, 2, 3
├─ Font: Times New Roman 12pt
├─ Spacing: Double
├─ Margins: 1 inch
└─ Page numbers: Bottom center
```

**Kullanım**:
1. **DOCX İndir** butonuna tıklayın
2. `draft.docx` dosyası indirilir
3. Microsoft Word'de açın
4. İstediğiniz gibi düzenleyin

### 6.4 AI Modeli Seçimi

| Model | Kullanım | Hız | Kalite |
|-------|----------|-----|--------|
| **Ollama (command-r7b)** | Text generation | 🚀 Hızlı | ⭐⭐⭐⭐ |
| **Ollama (llama3.2-vision)** | Chart analysis | 🚀 Hızlı | ⭐⭐⭐⭐ |
| **Gemini** | Fallback/Alternative | 🐌 Yavaş | ⭐⭐⭐⭐⭐ |

> 💡 **İpucu**: Ollama yerel olarak çalıştığı için internet gerektirmez ve daha hızlıdır.

---

## 7. Sık Sorulan Sorular

### 7.1 Genel Sorular

**S: Uygulama ücretsiz mi?**
C: Evet, tamamen ücretsizdir. Sadece bilgisayarınızda çalışır.

**S: İnternet bağlantısı gerekli mi?**
C: Makale aramak için evet. PDF işleme ve AI taslak oluşturma offline çalışır.

**S: Verilerim güvende mi?**
C: Evet, tüm veriler sadece sizin bilgisayarınızda saklanır. Bulut servisi kullanılmaz.

**S: Kaç makale yükleyebilirim?**
C: Disk alanınız elverdiği kadar. Tarayıcı 2GB civarı IndexedDB limiti vardır.

### 7.2 PDF İşleme Soruları

**S: Taranmış (scanned) PDF'leri işleyebilir mi?**
C: Hayır, OCR desteği şu anda mevcut değil. Sadece selectable text içeren PDF'ler desteklenir.

**S: PDF'den metin çıkarma ne kadar sürer?**
C: 
- 10-20 sayfa: ~5-10 saniye
- 50-100 sayfa: ~30-60 saniye
- 100+ sayfa: ~1-2 dakika

**S: Neden bazı PDF'ler işlenmiyor?**
C: Olası sebepler:
- Şifreli PDF
- Bozuk dosya
- Taranmış PDF (OCR gerekli)
- Çok büyük boyut (100MB+)

### 7.3 AI Taslak Soruları

**S: AI taslağı ne kadar sürede oluşturur?**
C:
- 3 referans: ~1-2 dakika
- 5 referans: ~2-3 dakika
- Chart analizi ile: +30-60 saniye

**S: Taslak ne kadar uzun olur?**
C: Minimum 2500 kelime (~4-5 sayfa). Maksimum model kapasitesine bağlıdır.

**S: Taslaktaki referanslar güvenilir mi?**
C: AI sadece sağladığınız referansları kullanır. Uydurma (hallucination) olmaması için programlanmıştır.

**S: Chart analizi ne kadar doğru?**
C: Vision model genel olarak doğrudur, ancak komplex chart'larda manuel kontrol önerilir.

---

## 8. İpuçları ve Püf Noktaları

### 8.1 Arama İpuçları

✅ **Yapılması Gerekenler**:
- Spesifik anahtar kelimeler kullanın
- Tırnak işareti ile exact match arayın: `"machine learning"`
- Boolean operatörler kullanın: `AI AND healthcare`
- Yıl filtresini daraltın

❌ **Yapılmaması Gerekenler**:
- Çok genel terimler (örn: "AI", "science")
- Türkçe karakterler (sistemde İngilizce arama daha iyi sonuç verir)
- 50+ kelimelik uzun sorgular

### 8.2 PDF Yönetimi İpuçları

✅ **En İyi Uygulamalar**:
- PDF'leri mantıklı şekilde isimlendirin (örn: `Smith_2023_Blockchain.pdf`)
- Düzenli olarak yedekleme alın (`assets/` klasörünü kopyalayın)
- Gereksiz makaleleri temizleyin (disk alanı için)
- İndeks tutun (Excel/Notion'da makale listesi)

### 8.3 AI Taslak İpuçları

✅ **Kaliteli Taslak İçin**:
1. **İyi Referanslar Seçin**:
   - En az 3-5 makale
   - Güncel kaynaklar (son 5 yıl)
   - Farklı bakış açıları
   - Full text mevcut

2. **Net Konu/Tez Belirtin**:
   ```
   ❌ Kötü: "AI hakkında bir şey"
   ✅ İyi: "AI-driven diagnostic tools in radiology"
   
   ❌ Kötü: "AI iyidir"
   ✅ İyi: "AI-driven diagnostics reduce error rates by 30%"
   ```

3. **Detaylı Kapsam Verin**:
   ```
   ❌ Kötü: "Genel bakış"
   ✅ İyi: "Technical implementation, case studies from 
             3 hospitals, cost-benefit analysis"
   ```

4. **Chart'ları Akıllıca Kullanın**:
   - Yüksek çözünürlük (min 800x600px)
   - Net etiketler ve başlıklar
   - Renkli chart'lar daha iyi analiz edilir

### 8.4 Zaman Tasarrufu İpuçları

⚡ **Hızlı İş Akışı**:
```
1. Sabah: 30 dakika makale arama ve kaydetme
2. Öğlen: 1 saat PDF yükleme ve metin çıkarma
3. Akşam: 2 saat taslak oluşturma ve düzenleme
───────────────────────────────────────────────
Toplam: 3.5 saat → Tam taslak hazır! 🎉
```

---

## 9. Sorun Giderme

Detaylı sorun giderme için lütfen [Troubleshooting Guide](TROUBLESHOOTING.md) dosyasına bakın.

### Hızlı Çözümler

| Sorun | Hızlı Çözüm |
|-------|-------------|
| Uygulama başlamıyor | `npm install` → `npm run dev` |
| PDF yüklenmiyor | Server'ı restart edin (Ctrl+C → `npm run dev`) |
| Ollama çalışmıyor | `ollama serve` |
| Taslak oluşturulmuyor | Referans sayısını azaltın (3-4) |

---

## 10. Klavye Kısayolları

| Kısayol | İşlev | Workspace |
|---------|-------|-----------|
| `Ctrl + 1` | Arama workspace | Tümü |
| `Ctrl + 2` | Kitaplığım workspace | Tümü |
| `Ctrl + 3` | Yazım asistanı workspace | Tümü |
| `Ctrl + S` | Makale kaydet | Arama |
| `Ctrl + U` | PDF yükle | Kitaplığım |
| `Delete` | Seçili makaleyi sil | Kitaplığım |
| `Ctrl + Enter` | Taslak oluştur | Yazım Asistanı |
| `Ctrl + E` | LaTeX export | Yazım Asistanı |
| `Ctrl + D` | DOCX export | Yazım Asistanı |
| `Esc` | Modal kapat | Tümü |
| `Ctrl + F` | Arama odağı | Tümü |

---

## 11. Destek ve Geri Bildirim

### 11.1 Yardım Alın

Sorun yaşıyorsanız:

1. **README.md** dosyasını okuyun
2. **Console**'u kontrol edin (F12)
3. **GitHub Issues** bölümünde sorun bildirin
4. **Discord** topluluğuna katılın _(yakında)_

### 11.2 Geri Bildirim

Önerileriniz bizim için değerlidir:
- 📧 Email: support@example.com
- 💬 Discord: [Join Server](https://discord.gg/example)
- 🐦 Twitter: [@example](https://twitter.com/example)

---

**Son Güncelleme**: 2026-01-14
**Versiyon**: 0.0.0
