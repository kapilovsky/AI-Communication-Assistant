const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// ✅ Helper to get session ID from store
import { useSessionStore } from "./store";

function getSessionHeaders() {
  const sessionId = useSessionStore.getState().sessionId;
  return sessionId ? { "X-Session-ID": sessionId } : {};
}

export interface SessionData {
  user_name: string;
  scenario_type: string;
  audience_type: string;
  scenario_context: string;
  communication_mode: string;
  topic?: string;
  communication_level?: string;
}

export interface CoachingPrompts {
  questions: string[];
  summary: string;
  scenario_context: string;
}

export interface CommunicationAnalysis {
  evaluation: {
    category: string;
    score: number;
    feedback: string;
    improvement_tip: string;
  }[];
  overall_summary: string;
  actionable_suggestions: string[];
  strengths: string[];
  confidence_level: string;
}

export interface AudioAnalysisResponse {
  timestamp: string;
  transcription: string;
  communication_analysis: CommunicationAnalysis;
  session_info_used: SessionData;
}

export interface VideoAnalysisResponse {
  message: string;
  total_frames: number;
  frames_analyzed: number;
  engagement_signals: any;
  confidence_indicators: any;
}

export interface CoachingReport {
  session_summary: string;
  clarity_score: string;
  confidence_score: string;
  engagement_score: string;
  structure_assessment: string;
  tone_analysis: string;
  pacing_feedback: string;
  strengths: string[];
  areas_for_improvement: string[];
  confidence_trend: string;
  clarity_trend: string;
  coaching_recommendations: string[];
  overall_score: string;
  next_steps: string;
}

// ✅ Start a new coaching session - returns session ID
export async function startSession(
  data: FormData
): Promise<{ session_id: string; data: any }> {
  const response = await fetch(`${API_BASE_URL}/start-session`, {
    method: "POST",
    body: data,
  });

  if (!response.ok) {
    throw new Error("Failed to start session");
  }

  const result = await response.json();

  // ✅ Store session ID in store
  useSessionStore.getState().setSessionId(result.session_id);

  return result;
}

// Get session info
export async function getSessionInfo(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/get-session-info`, {
    headers: getSessionHeaders(), // ✅ Send session ID
  });

  if (!response.ok) {
    throw new Error("Failed to get session info");
  }

  return response.json();
}

// Generate coaching prompts
export async function generatePrompts(): Promise<CoachingPrompts> {
  const response = await fetch(`${API_BASE_URL}/generate-prompts`, {
    headers: getSessionHeaders(), // ✅ Send session ID
  });

  if (!response.ok) {
    throw new Error("Failed to generate prompts");
  }

  return response.json();
}

// Play prompt audio
export const playPromptAudio = async (promptId: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/prompt-text/${promptId}`, {
      headers: getSessionHeaders(), // ✅ Send session ID
    });
    const data = await response.json();

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(data.text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (voice) =>
          voice.name.includes("Google") ||
          voice.name.includes("Microsoft") ||
          voice.lang.startsWith("en")
      );

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      speechSynthesis.speak(utterance);
    } else {
      throw new Error("Text-to-speech not supported in this browser");
    }
  } catch (error) {
    console.error("Error playing prompt audio:", error);
    throw error;
  }
};

// Upload and analyze audio
export async function uploadAudio(
  audioBlob: Blob
): Promise<AudioAnalysisResponse> {
  const formData = new FormData();
  formData.append("audio", audioBlob, "response.wav");

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
    headers: getSessionHeaders(), // ✅ Send session ID
  });

  if (!response.ok) {
    throw new Error("Failed to upload audio");
  }

  return response.json();
}

// Analyze video
export async function analyzeVideo(
  videoBlob: Blob
): Promise<VideoAnalysisResponse> {
  const formData = new FormData();
  formData.append("video", videoBlob, "response.mp4");

  const response = await fetch(`${API_BASE_URL}/analyze-video`, {
    method: "POST",
    body: formData,
    headers: getSessionHeaders(), // ✅ Send session ID
  });

  if (!response.ok) {
    throw new Error("Failed to analyze video");
  }

  return response.json();
}

// Generate final report
export async function generateReport(): Promise<{
  message: string;
  report: CoachingReport;
  report_type: string;
}> {
  const response = await fetch(`${API_BASE_URL}/generate-report`, {
    method: "POST",
    headers: getSessionHeaders(), // ✅ Send session ID
  });

  if (!response.ok) {
    throw new Error("Failed to generate report");
  }

  return response.json();
}
