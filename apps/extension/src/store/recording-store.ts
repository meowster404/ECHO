import { create } from 'zustand';
import type { RecordingState } from '@echo/types';

interface RecordingStore {
  state: RecordingState;
  sessionId: string | null;
  elapsedMs: number;
  currentDomain: string | null;
  error: string | null;
  setState: (state: RecordingState) => void;
  setSessionId: (id: string | null) => void;
  setElapsedMs: (ms: number) => void;
  setCurrentDomain: (domain: string | null) => void;
  setError: (error: string | null) => void;
}

export const useRecordingStore = create<RecordingStore>((set) => ({
  state: 'idle',
  sessionId: null,
  elapsedMs: 0,
  currentDomain: null,
  error: null,
  setState: (state) => set({ state }),
  setSessionId: (sessionId) => set({ sessionId }),
  setElapsedMs: (elapsedMs) => set({ elapsedMs }),
  setCurrentDomain: (currentDomain) => set({ currentDomain }),
  setError: (error) => set({ error }),
}));
