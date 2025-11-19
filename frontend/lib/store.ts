import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SessionData {
  user_name?: string;
  scenario_type: string;
  audience_type: string;
  scenario_context: string;
  communication_mode: string;
  topic?: string;
  background_content?: string;
}

export interface CoachingPrompts {
  questions: string[];
  summary?: string;
  scenario_context?: string;
  coaching_focus?: string[];
}

export interface AudioAnalysis {
  timestamp: string;
  transcription: string;
  communication_analysis: any;
}

export interface VideoAnalysis {
  timestamp: string;
  total_frames: number;
  frames_analyzed: number;
  engagement_signals: any;
  confidence_indicators: any;
}

interface SessionStore {
  // ✅ Session ID
  sessionId: string | null;
  setSessionId: (id: string) => void;

  // Session Data
  sessionData: SessionData | null;
  setSessionData: (data: SessionData) => void;

  // Prompts
  prompts: CoachingPrompts | null;
  setPrompts: (prompts: CoachingPrompts) => void;

  // Current Progress
  currentPromptIndex: number;
  nextPrompt: () => void;
  setCurrentPromptIndex: (index: number) => void;

  // Store ALL responses
  audioAnalyses: AudioAnalysis[];
  videoAnalyses: VideoAnalysis[];
  addAudioAnalysis: (analysis: AudioAnalysis) => void;
  addVideoAnalysis: (analysis: VideoAnalysis) => void;

  // Final Report
  finalReport: any;
  setFinalReport: (report: any) => void;

  // Reset
  reset: () => void;
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      // Initial State
      sessionId: null, // ✅ Track session ID
      sessionData: null,
      prompts: null,
      currentPromptIndex: 0,
      audioAnalyses: [],
      videoAnalyses: [],
      finalReport: null,

      // Setters
      setSessionId: (id) => set({ sessionId: id }), // ✅ Store session ID
      setSessionData: (data) => set({ sessionData: data }),
      setPrompts: (prompts) => set({ prompts }),
      nextPrompt: () =>
        set((state) => ({
          currentPromptIndex: state.currentPromptIndex + 1,
        })),
      setCurrentPromptIndex: (index) => set({ currentPromptIndex: index }),

      addAudioAnalysis: (analysis) =>
        set((state) => ({
          audioAnalyses: [...state.audioAnalyses, analysis],
        })),
      addVideoAnalysis: (analysis) =>
        set((state) => ({
          videoAnalyses: [...state.videoAnalyses, analysis],
        })),

      setFinalReport: (report) => set({ finalReport: report }),

      // ✅ Reset clears session ID and all data
      reset: () =>
        set({
          sessionId: null,
          sessionData: null,
          prompts: null,
          currentPromptIndex: 0,
          audioAnalyses: [],
          videoAnalyses: [],
          finalReport: null,
        }),
    }),
    {
      name: "communication-coaching-session",
      partialize: (state) => ({
        sessionId: state.sessionId, // ✅ Persist session ID
        sessionData: state.sessionData,
        prompts: state.prompts,
        currentPromptIndex: state.currentPromptIndex,
        audioAnalyses: state.audioAnalyses,
        videoAnalyses: state.videoAnalyses,
        finalReport: state.finalReport,
      }),
    }
  )
);
