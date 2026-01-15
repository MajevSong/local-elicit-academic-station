# 📙 API Documentation

> API Referans Dokümantasyonu - Local Elicit Academic Station

## İçindekiler

1. [OpenAlex API](#1-openalex-api)
2. [Ollama API](#2-ollama-api)
3. [Gemini API](#3-gemini-api)
4. [Backend API (Express)](#4-backend-api-express)
5. [IndexedDB (Dexie)](#5-indexeddb-dexie)
6. [Error Handling](#6-error-handling)

---

## 1. OpenAlex API

OpenAlex, 250+ milyon akademik makaleye ücretsiz erişim sağlayan açık kaynaklı bir API'dir.

### 1.1 Base URL

```
https://api.openalex.org
```

### 1.2 Endpoints

#### Search Works

```http
GET /works?search={query}&filter={filters}&sort={sort_field}&page={page}
```

**Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | Yes | Arama terimi |
| `filter` | string | No | Filtre string'i (virgülle ayrılmış) |
| `sort` | string | No | Sıralama alanı |
| `per_page` | integer | No | Sayfa başına sonuç (max: 200) |
| `page` | integer | No | Sayfa numarası |
| `mailto` | string | No | Email (polite pool için) |

**Filter Examples**:

```javascript
// Yıl aralığı
filter=publication_year:2020-2024

// Minimum atıf
filter=cited_by_count:>50

// Kombine filtreler
filter=publication_year:2020-2024,cited_by_count:>50

// Açık erişim
filter=is_oa:true
```

**Sort Options**:
- `relevance` - İlgililik (default)
- `cited_by_count:desc` - En çok atıf alan
- `publication_date:desc` - En yeni
- `publication_date:asc` - En eski

**Example Request**:

```bash
curl "https://api.openalex.org/works?search=machine+learning&filter=publication_year:2020-2024,cited_by_count:>10&sort=cited_by_count:desc&per_page=25&page=1&mailto=your@email.com"
```

**Example Response**:

```json
{
  "meta": {
    "count": 125847,
    "db_response_time_ms": 42,
    "page": 1,
    "per_page": 25
  },
  "results": [
    {
      "id": "https://openalex.org/W1234567890",
      "doi": "https://doi.org/10.1234/example",
      "title": "Machine Learning in Healthcare: A Survey",
      "display_name": "Machine Learning in Healthcare: A Survey",
      "publication_year": 2023,
      "publication_date": "2023-05-15",
      "type": "article",
      "cited_by_count": 157,
      "is_retracted": false,
      "is_paratext": false,
      "authorships": [
        {
          "author_position": "first",
          "author": {
            "id": "https://openalex.org/A1234567890",
            "display_name": "John Smith",
            "orcid": "https://orcid.org/0000-0001-2345-6789"
          },
          "institutions": [
            {
              "id": "https://openalex.org/I1234567890",
              "display_name": "Stanford University",
              "country_code": "US"
            }
          ]
        }
      ],
      "biblio": {
        "volume": "42",
        "issue": "3",
        "first_page": "123",
        "last_page": "145"
      },
      "abstract_inverted_index": {
        "Machine": [0, 15],
        "learning": [1, 16],
        "has": [2],
        "revolutionized": [3]
      },
      "open_access": {
        "is_oa": true,
        "oa_status": "gold",
        "oa_url": "https://example.com/paper.pdf"
      },
      "primary_location": {
        "source": {
          "display_name": "Nature Machine Intelligence",
          "issn_l": "2522-5839",
          "type": "journal"
        }
      },
      "referenced_works": ["https://openalex.org/W987654321"],
      "related_works": ["https://openalex.org/W123456789"]
    }
  ],
  "group_by": []
}
```

### 1.3 Rate Limits

| Pool | Rate Limit | Requirements |
|------|------------|--------------|
| Default | 10 requests/second | Anonim |
| Polite | 100 requests/second | `mailto` parametresi gerekli |
| Premium | No limit | OpenAlex Plus API key |

### 1.4 Abstract Reconstruction

OpenAlex abstract'ları inverted index formatında döner. Reconstruct için:

```typescript
function reconstructAbstract(invertedIndex: Record<string, number[]>): string {
  if (!invertedIndex) return '';
  
  const words: [string, number][] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    positions.forEach(pos => words.push([word, pos]));
  }
  
  words.sort((a, b) => a[1] - b[1]);
  return words.map(w => w[0]).join(' ');
}
```

### 1.5 Error Responses

```json
{
  "error": "Invalid filter syntax",
  "message": "The filter 'publication_year:invalid' is not valid",
  "status": 400
}
```

**Common Status Codes**:
- `200` - Success
- `400` - Bad request
- `403` - Forbidden (rate limit exceeded)
- `404` - Not found
- `500` - Server error

---

## 2. Ollama API

Ollama, yerel AI modellerini çalıştırmak için kullanılan API.

### 2.1 Base URL

```
http://localhost:11434
```

### 2.2 Endpoints

#### List Models

```http
GET /api/tags
```

**Response**:

```json
{
  "models": [
    {
      "name": "command-r7b:latest",
      "modified_at": "2024-01-10T10:30:00Z",
      "size": 4660000000,
      "digest": "sha256:abc123...",
      "details": {
        "format": "gguf",
        "family": "command-r",
        "parameter_size": "7B",
        "quantization_level": "Q4_0"
      }
    },
    {
      "name": "llama3.2-vision:latest",
      "size": 7420000000
    }
  ]
}
```

#### Generate Text

```http
POST /api/generate
```

**Request Body**:

```json
{
  "model": "command-r7b",
  "prompt": "Explain quantum computing in simple terms",
  "stream": false,
  "options": {
    "temperature": 0.7,
    "top_p": 0.9,
    "top_k": 40,
    "num_ctx": 32768,
    "num_predict": 8192,
    "repeat_penalty": 1.1,
    "stop": ["\n\n", "###"]
  }
}
```

**Parameters**:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `model` | string | required | Model adı |
| `prompt` | string | required | İstek metni |
| `stream` | boolean | `true` | Stream yanıt |
| `temperature` | float | `0.8` | Yaratıcılık (0.0-2.0) |
| `top_p` | float | `0.9` | Nucleus sampling |
| `top_k` | integer | `40` | Top-k sampling |
| `num_ctx` | integer | `2048` | Context window |
| `num_predict` | integer | `128` | Max tokens |
| `repeat_penalty` | float | `1.1` | Tekrar cezası |

**Response (non-streaming)**:

```json
{
  "model": "command-r7b",
  "created_at": "2024-01-14T20:30:00Z",
  "response": "Quantum computing is a revolutionary computing paradigm...",
  "done": true,
  "context": [128, 256, 512],
  "total_duration": 5432000000,
  "load_duration": 432000000,
  "prompt_eval_count": 25,
  "prompt_eval_duration": 1234000000,
  "eval_count": 150,
  "eval_duration": 3766000000
}
```

**Response (streaming)**:

```json
{"model":"command-r7b","created_at":"...","response":"Quantum","done":false}
{"model":"command-r7b","created_at":"...","response":" computing","done":false}
{"model":"command-r7b","created_at":"...","response":" is","done":false}
...
{"model":"command-r7b","created_at":"...","response":"","done":true,"total_duration":5432000000}
```

#### Vision Model

```http
POST /api/generate
```

**Request Body**:

```json
{
  "model": "llama3.2-vision",
  "prompt": "Describe this image in detail",
  "images": [
    "iVBORw0KGgoAAAANSUhEUgAAAAUA..."
  ],
  "stream": false
}
```

**Images**: Base64 encoded PNG/JPEG

**Response**:

```json
{
  "model": "llama3.2-vision",
  "response": "The image shows a bar chart with three bars representing different machine learning algorithms. The x-axis shows the algorithm names (Random Forest, Gradient Boosting, Logistic Regression) and the y-axis shows accuracy percentages. Random Forest achieves the highest accuracy at approximately 94.3%...",
  "done": true
}
```

### 2.3 Error Responses

```json
{
  "error": "model 'nonexistent' not found, try pulling it first"
}
```

**Common Errors**:
- Model not found - `ollama pull <model>`
- Connection refused - `ollama serve` çalıştırın
- Out of memory - Daha küçük model veya `num_ctx` azaltın

---

## 3. Gemini API

Google Gemini Pro API fallback/alternative olarak kullanılır.

### 3.1 Base URL

```
https://generativelanguage.googleapis.com/v1beta
```

### 3.2 Authentication

```javascript
import { GoogleGenerativeAI } from "@google/genai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });
```

### 3.3 Generate Content

```typescript
const result = await model.generateContent({
  contents: [{
    role: "user",
    parts: [{ text: "Explain quantum computing" }]
  }],
  generationConfig: {
    temperature: 0.7,
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 8192
  }
});

const response = result.response.text();
```

### 3.4 Rate Limits

| Tier | RPM | TPM |
|------|-----|-----|
| Free | 60 | 32,000 |
| Paid | Custom | Custom |

---

## 4. Backend API (Express)

Local Node.js server dosya yönetimi için.

### 4.1 Base URL

```
http://localhost:3001
```

### 4.2 Endpoints

#### Upload File

```http
POST /api/upload
```

**Request**:
- Content-Type: `multipart/form-data`
- Field: `file` (PDF file)

```javascript
const formData = new FormData();
formData.append('file', pdfFile);

const response = await fetch('http://localhost:3001/api/upload', {
  method: 'POST',
  body: formData
});
```

**Response**:

```json
{
  "success": true,
  "url": "http://localhost:3001/assets/research_paper.pdf",
  "filename": "research_paper.pdf",
  "size": 5670000
}
```

**Error Response**:

```json
{
  "error": "No file uploaded"
}
```

#### Save Text

```http
POST /api/save-text
```

**Request**:

```json
{
  "filename": "research_paper.txt",
  "content": "Extracted PDF text here..."
}
```

**Response**:

```json
{
  "success": true,
  "url": "http://localhost:3001/assets/research_paper.txt"
}
```

#### Delete File

```http
DELETE /api/delete/:filename
```

**Parameters**:
- `filename` - Silinecek dosya adı

**Example**:

```javascript
await fetch('http://localhost:3001/api/delete/research_paper.pdf', {
  method: 'DELETE'
});
```

**Response**:

```json
{
  "success": true
}
```

#### List Files

```http
GET /api/files
```

**Response**:

```json
{
  "files": [
    {
      "name": "paper1.pdf",
      "size": 5670000,
      "created": "2024-01-10T10:30:00Z"
    },
    {
      "name": "paper1.txt",
      "size": 125000,
      "created": "2024-01-10T10:30:15Z"
    }
  ]
}
```

#### Static File Serving

```http
GET /assets/:filename
```

**Example**:

```
http://localhost:3001/assets/research_paper.pdf
```

Returns the actual file with appropriate `Content-Type` header.

### 4.3 Configuration

```javascript
// server.js
const PORT = process.env.SERVER_PORT || 3001;
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
```

### 4.4 Error Codes

| Status | Error | Cause |
|--------|-------|-------|
| 400 | No file uploaded | Eksik file field |
| 400 | Missing filename or content | Eksik parameter |
| 413 | Payload Too Large | File > 50MB |
| 500 | Internal Server Error | Disk yazma hatası |

---

## 5. IndexedDB (Dexie)

Client-side veritabanı.

### 5.1 Schema

```typescript
import Dexie, { Table } from 'dexie';

export interface Paper {
  id: string;              // Primary key
  title: string;
  authors: string[];
  year: number;
  doi?: string;
  url?: string;
  citationCount?: number;
  abstract?: string;
  fullText?: string;
  fileBlob?: Blob;
  methodology?: string;
  findings?: string;
  createdAt: Date;
  updatedAt: Date;
}

class AcademicDB extends Dexie {
  papers!: Table<Paper, string>;
  
  constructor() {
    super('AcademicStationDB');
    
    this.version(1).stores({
      papers: 'id, title, year, citationCount, createdAt'
    });
  }
}

export const db = new AcademicDB();
```

### 5.2 CRUD Operations

#### Create

```typescript
await db.papers.add({
  id: crypto.randomUUID(),
  title: "Paper Title",
  authors: ["John Doe"],
  year: 2024,
  citationCount: 0,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

#### Read

```typescript
// By ID
const paper = await db.papers.get('abc-123-def');

// All
const allPapers = await db.papers.toArray();

// Filter
const recentPapers = await db.papers
  .where('year')
  .above(2020)
  .toArray();

// Sort
const topCited = await db.papers
  .orderBy('citationCount')
  .reverse()
  .limit(10)
  .toArray();
```

#### Update

```typescript
await db.papers.update('abc-123-def', {
  methodology: "Updated methodology",
  updatedAt: new Date()
});
```

#### Delete

```typescript
// Single
await db.papers.delete('abc-123-def');

// Multiple
await db.papers.bulkDelete(['id1', 'id2', 'id3']);

// All
await db.papers.clear();
```

### 5.3 Transactions

```typescript
await db.transaction('rw', db.papers, async () => {
  const paper = await db.papers.get('abc-123-def');
  if (paper) {
    paper.citationCount++;
    paper.updatedAt = new Date();
    await db.papers.put(paper);
  }
});
```

### 5.4 Storage Limits

| Browser | Limit |
|---------|-------|
| Chrome | ~60% of disk space |
| Firefox | ~50% of disk space |
| Safari | 500MB (hard limit) |
| Edge | ~60% of disk space |

---

## 6. Error Handling

### 6.1 API Error Class

```typescript
export class APIError extends Error {
  constructor(
    public statusCode: number,
    public service: string,
    message: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}
```

### 6.2 Error Handling Patterns

#### Fetch with Retry

```typescript
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        throw new APIError(
          response.status,
          'API',
          `HTTP ${response.status}: ${response.statusText}`
        );
      }
      
      return response;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // Exponential backoff
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw new Error('Max retries exceeded');
}
```

#### Global Error Handler

```typescript
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Promise Rejection]', event.reason);
  
  if (event.reason instanceof APIError) {
    alert(`API Error: ${event.reason.message}`);
  }
});
```

### 6.3 Common Error Scenarios

```typescript
// Network error
try {
  const data = await fetchAPI('/endpoint');
} catch (error) {
  if (error.message.includes('Failed to fetch')) {
    console.error('Network error - check internet connection');
  }
}

// Timeout
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000);

try {
  const response = await fetch(url, {
    signal: controller.signal
  });
} catch (error) {
  if (error.name === 'AbortError') {
    console.error('Request timeout');
  }
} finally {
  clearTimeout(timeoutId);
}
```

---

## 7. SDK Examples

### 7.1 OpenAlex Client

```typescript
class OpenAlexClient {
  private baseURL = 'https://api.openalex.org';
  private email: string;
  
  constructor(email: string) {
    this.email = email;
  }
  
  async searchWorks(params: {
    query: string;
    filters?: Record<string, any>;
    page?: number;
    perPage?: number;
  }): Promise<any> {
    const url = new URL(`${this.baseURL}/works`);
    url.searchParams.set('search', params.query);
    url.searchParams.set('mailto', this.email);
    
    if (params.filters) {
      const filterStr = Object.entries(params.filters)
        .map(([key, value]) => `${key}:${value}`)
        .join(',');
      url.searchParams.set('filter', filterStr);
    }
    
    const response = await fetch(url.toString());
    return response.json();
  }
}

// Usage
const client = new OpenAlexClient('your@email.com');
const results = await client.searchWorks({
  query: 'machine learning',
  filters: { publication_year: '2020-2024' },
  page: 1,
  perPage: 25
});
```

### 7.2 Ollama Client

```typescript
class OllamaClient {
  private baseURL = 'http://localhost:11434';
  
  async generate(params: {
    model: string;
    prompt: string;
    options?: any;
  }): Promise<string> {
    const response = await fetch(`${this.baseURL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        stream: false
      })
    });
    
    const data = await response.json();
    return data.response;
  }
  
  async analyzeImage(
    model: string,
    prompt: string,
    imageBase64: string
  ): Promise<string> {
    const response = await fetch(`${this.baseURL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        images: [imageBase64],
        stream: false
      })
    });
    
    const data = await response.json();
    return data.response;
  }
}
```

---

## 8. Testing

### 8.1 API Testing with cURL

```bash
# OpenAlex
curl "https://api.openalex.org/works?search=AI&per_page=1"

# Ollama - List models
curl http://localhost:11434/api/tags

# Ollama - Generate
curl http://localhost:11434/api/generate -d '{
  "model": "command-r7b",
  "prompt": "Hello",
  "stream": false
}'

# Backend - Upload
curl -X POST http://localhost:3001/api/upload \
  -F "file=@paper.pdf"

# Backend - Delete
curl -X DELETE http://localhost:3001/api/delete/paper.pdf
```

### 8.2 Integration Tests

```typescript
describe('API Integration', () => {
  it('should search papers on OpenAlex', async () => {
    const results = await searchPapers({
      query: 'test',
      perPage: 1
    });
    expect(results.results.length).toBe(1);
  });
  
  it('should upload and retrieve PDF', async () => {
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const url = await uploadPDF(file);
    expect(url).toContain('/assets/test.pdf');
  });
});
```

---

**Son Güncelleme**: 2026-01-14
**API Versiyonları**:
- OpenAlex: Public API (no version)
- Ollama: Compatible with v0.1.x
- Gemini: v1beta
- Backend: Custom (v0.0.0)
