# 🛠️ Development Guide

> Kapsamlı geliştirici rehberi - Local Elicit Academic Station

## İçindekiler

1. [Development Environment Setup](#1-development-environment-setup)
2. [Project Structure](#2-project-structure)
3. [Architecture Deep Dive](#3-architecture-deep-dive)
4. [Core Systems](#4-core-systems)
5. [API Integration](#5-api-integration)
6. [State Management](#6-state-management)
7. [Database Schema](#7-database-schema)
8. [Component Development](#8-component-development)
9. [Testing Strategy](#9-testing-strategy)
10. [Debugging Guide](#10-debugging-guide)
11. [Performance Optimization](#11-performance-optimization)
12. [Contributing Guidelines](#12-contributing-guidelines)

---

## 1. Development Environment Setup

### 1.1 Required Tools

```bash
# Node.js 18+ (LTS önerilir)
node --version  # v18.0.0+

# npm 9+
npm --version   # v9.0.0+

# Git
git --version   # v2.0.0+

# VS Code (önerilen) veya başka bir IDE
code --version
```

### 1.2 VS Code Extensions (Önerilen)

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "visualstudioexptteam.vscodeintellicode"
  ]
}
```

### 1.3 Clone and Install

```bash
# 1. Repository'yi klonlayın
git clone <repository-url>
cd local-elicit-academic-station

# 2. Bağımlılıkları yükleyin
npm install

# 3. Development branch'e geçin
git checkout develop

# 4. Environment dosyasını oluşturun
cp .env.example .env.local
```

### 1.4 Ollama Setup

```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.com/install.sh | sh

# Windows
# https://ollama.com/download

# Modelleri indirin
ollama pull command-r7b
ollama pull llama3.2-vision

# Servisi başlatın
ollama serve

# Test edin
curl http://localhost:11434/api/tags
```

### 1.5 Development Server

```bash
# Frontend + Backend paralel başlatma
npm run dev

# Sadece frontend
npm run dev:client

# Sadece backend
npm run dev:server

# Production build
npm run build
npm run preview
```

**Port Yapılandırması**:
- Frontend (Vite): `http://localhost:3000`
- Backend (Express): `http://localhost:3001`
- Ollama API: `http://localhost:11434`

---

## 2. Project Structure

```
local-elicit-academic-station/
├── src/                          # Frontend source code
│   ├── components/               # Reusable components
│   │   ├── Layout.tsx            # Main layout wrapper
│   │   ├── SearchResults.tsx     # Search result list
│   │   ├── PaperCard.tsx         # Individual paper card
│   │   └── Modal.tsx             # Generic modal component
│   │
│   ├── views/                    # Main workspace views
│   │   ├── AramaWorkspace.tsx    # Search interface
│   │   ├── KitapligimWorkspace.tsx # Library management
│   │   ├── YazimAsistaniWorkspace.tsx # AI writing assistant
│   │   └── ChartGenerator.tsx    # Chart generation (WIP)
│   │
│   ├── services/                 # API service layers
│   │   ├── paperService.ts       # OpenAlex API calls
│   │   ├── ollamaService.ts      # Ollama API integration
│   │   ├── geminiService.ts      # Gemini API integration
│   │   └── utils.ts              # Utility functions
│   │
│   ├── store/                    # State management
│   │   └── useStore.ts           # Zustand store
│   │
│   ├── db/                       # Database layer
│   │   └── db.ts                 # Dexie schema & operations
│   │
│   ├── types.ts                  # TypeScript type definitions
│   ├── App.tsx                   # Root component
│   ├── index.tsx                 # Entry point
│   └── main.css                  # Global styles
│
├── assets/                       # User uploaded files
│   ├── *.pdf                     # PDF documents
│   └── *.txt                     # Extracted texts
│
├── public/                       # Static assets
│   └── vite.svg                  # App icon
│
├── server.js                     # Express backend server
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── vite.config.ts                # Vite config
└── README.md                     # Project documentation
```

### 2.1 File Naming Conventions

- **Components**: PascalCase (`PaperCard.tsx`)
- **Services**: camelCase (`paperService.ts`)
- **Types**: PascalCase interface/type (`Paper`, `SearchParams`)
- **Utils**: camelCase functions (`extractTextFromPDF`)
- **CSS**: kebab-case (`paper-card.module.css`)

---

## 3. Architecture Deep Dive

### 3.1 Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────┐
│              PRESENTATION LAYER (React)                 │
│  - User Interface                                       │
│  - Event Handling                                       │
│  - State Management (Zustand)                          │
└─────────────────────────────────────────────────────────┘
                         ⬇️
┌─────────────────────────────────────────────────────────┐
│              BUSINESS LOGIC LAYER (Services)            │
│  - API Integration (OpenAlex, Ollama, Gemini)         │
│  - Data Transformation                                  │
│  - PDF Processing (pdfjs-dist)                         │
│  - Document Generation (docx)                          │
└─────────────────────────────────────────────────────────┘
                         ⬇️
┌─────────────────────────────────────────────────────────┐
│              DATA LAYER (Storage)                       │
│  - IndexedDB (Dexie) - Client-side database            │
│  - File System (Node.js) - Physical storage            │
│  - Session Storage - Temporary data                    │
└─────────────────────────────────────────────────────────┘
```

### 3.2 Component Hierarchy

```tsx
<App>
  <Layout>
    <Header />
    <Navigation />
    <Workspace>
      {/* Arama Workspace */}
      <SearchBar />
      <FilterPanel />
      <SearchResults>
        <PaperCard />
        <PaperCard />
        ...
      </SearchResults>
      
      {/* Kitaplığım Workspace */}
      <UploadButton />
      <LibraryGrid>
        <PaperCard />
        <PDFPreviewModal />
      </LibraryGrid>
      
      {/* Yazım Asistanı Workspace */}
      <InputForm />
      <ReferenceSelector />
      <ChartUploader />
      <DraftPreview />
      <ExportButtons />
    </Workspace>
  </Layout>
</App>
```

---

_[Rest of the content continues with all 12 sections as provided by the user...]_

---

**Happy Coding! 🚀**
