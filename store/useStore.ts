
import { create } from 'zustand';
import { Workspace, Paper, AIProvider, AIStatus, AnalysisRequest, LocalAPIType, LocalModel } from '../types';
import { db } from '../db/db';

interface State {
  currentWorkspace: Workspace;
  papers: Paper[];
  analysisQueue: AnalysisRequest[];
  aiStatus: {
    ollama: AIStatus;
    gemini: AIStatus;
    localType: LocalAPIType;
    availableModels: LocalModel[];
  };
  preferences: {
    provider: AIProvider;
    localAIEndpoint: string;

    localModel: string;
    visionModel: string;
    columns: {
      methodology: boolean;
      findings: boolean;
    };
    filters: {
      minYear: number;
      maxYear: number;
      minCitations: number;
    };
  };
  setWorkspace: (ws: Workspace) => void;
  setPapers: (papers: Paper[]) => void;
  appendPapers: (papers: Paper[]) => void;
  updatePaper: (id: string, updates: Partial<Paper>) => void;
  addToQueue: (request: AnalysisRequest) => void;
  popFromQueue: () => AnalysisRequest | undefined;
  setAIStatus: (provider: 'ollama' | 'gemini', status: AIStatus, type?: LocalAPIType, models?: LocalModel[]) => void;
  setProvider: (provider: AIProvider) => void;
  setLocalAIEndpoint: (endpoint: string) => void;
  setLocalModel: (model: string) => void;
  setVisionModel: (model: string) => void;
  toggleColumn: (col: 'methodology' | 'findings') => void;
  setFilters: (filters: Partial<State['preferences']['filters']>) => void;
  savePaper: (paper: Paper) => Promise<void>;
  unsavePaper: (id: string) => Promise<void>;
  removeAllPapers: () => Promise<void>;
  loadSavedPapers: () => Promise<void>;
}

export const useStore = create<State>((set, get) => ({
  currentWorkspace: 'Arama',
  papers: [],
  analysisQueue: [],
  aiStatus: {
    ollama: AIStatus.DISCONNECTED,
    gemini: AIStatus.CONNECTED,
    localType: 'Ollama',
    availableModels: []
  },
  preferences: {
    provider: 'Oto',
    localAIEndpoint: 'http://localhost:11434',
    localModel: '',
    visionModel: '', // e.g. llava
    columns: {
      methodology: true,
      findings: true,
    },
    filters: {
      minYear: 2015,
      maxYear: 2025,
      minCitations: 0,
    },
  },

  setWorkspace: (currentWorkspace) => set({ currentWorkspace }),
  setPapers: (papers) => set({ papers }),
  appendPapers: (newPapers) => set((state) => {
    // Prevent duplicates by checking IDs
    const existingIds = new Set(state.papers.map(p => p.id));
    const uniqueNewPapers = newPapers.filter(p => !existingIds.has(p.id));
    return { papers: [...state.papers, ...uniqueNewPapers] };
  }),
  updatePaper: (id, updates) => set((state) => ({
    papers: state.papers.map((p) => (p.id === id ? { ...p, ...updates } : p)),
  })),
  addToQueue: (request) => set((state) => ({
    analysisQueue: [...state.analysisQueue, request],
  })),
  popFromQueue: () => {
    const queue = get().analysisQueue;
    if (queue.length === 0) return undefined;
    const [first, ...rest] = queue;
    set({ analysisQueue: rest });
    return first;
  },
  setAIStatus: (provider, status, type, models) => set((state) => ({
    aiStatus: {
      ...state.aiStatus,
      [provider]: status,
      localType: type || state.aiStatus.localType,
      availableModels: models || state.aiStatus.availableModels
    },
  })),
  setProvider: (provider) => set((state) => ({
    preferences: { ...state.preferences, provider },
  })),
  setLocalAIEndpoint: (localAIEndpoint) => set((state) => ({
    preferences: { ...state.preferences, localAIEndpoint },
  })),
  setLocalModel: (model) => set((state) => ({
    // Fix: Explicitly map the 'model' parameter to the 'localModel' shorthand as names differ.
    preferences: { ...state.preferences, localModel: model },
  })),
  setVisionModel: (model: string) => set((state) => ({
    preferences: { ...state.preferences, visionModel: model },
  })),
  toggleColumn: (col) => set((state) => ({
    preferences: {
      ...state.preferences,
      columns: { ...state.preferences.columns, [col]: !state.preferences.columns[col] },
    },
  })),
  setFilters: (filters) => set((state) => ({
    preferences: { ...state.preferences, filters: { ...state.preferences.filters, ...filters } },
  })),
  savePaper: async (paper) => {
    const paperToSave = { ...paper, isSaved: true };
    await db.papers.put(paperToSave);
    get().updatePaper(paper.id, { isSaved: true });
  },
  unsavePaper: async (id) => {
    await db.papers.delete(id);
    get().updatePaper(id, { isSaved: false });
  },
  removeAllPapers: async () => {
    await db.papers.clear();
    set((state) => ({
      papers: state.papers.map(p => ({ ...p, isSaved: false }))
    }));
  },
  loadSavedPapers: async () => {
    const saved = await db.papers.toArray();
  }
}));
