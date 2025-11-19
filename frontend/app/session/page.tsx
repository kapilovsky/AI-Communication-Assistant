"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import WebcamRecorder from "@/components/WebcamRecorder";
import SessionProgress from "@/components/SessionProgress";
import { useSessionStore } from "@/lib/store";
import {
  generatePrompts,
  playPromptAudio,
  uploadAudio,
  analyzeVideo,
  generateReport,
} from "@/lib/api";
import {
  Loader2,
  Volume2,
  ArrowRight,
  FileText,
  Pause,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";

export default function SessionPage() {
  const router = useRouter();
  const {
    sessionData,
    prompts,
    setPrompts,
    currentPromptIndex,
    nextPrompt,
    addAudioAnalysis,
    addVideoAnalysis,
    setFinalReport,
    audioAnalyses,
    videoAnalyses,
  } = useSessionStore();

  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [hasAnsweredCurrent, setHasAnsweredCurrent] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>("");

  useEffect(() => {
    if (!sessionData) {
      router.push("/scenario");
      return;
    }
    loadPrompts();
  }, [sessionData, router]);

  // Reset hasAnsweredCurrent when moving to next prompt
  useEffect(() => {
    setHasAnsweredCurrent(false);
  }, [currentPromptIndex]);

  // Add at the top of the component
  useEffect(() => {
    console.log("📊 Session State Debug:");
    console.log("  - Session ID:", useSessionStore.getState().sessionId);
    console.log("  - Audio Analyses:", audioAnalyses.length);
    console.log("  - Video Analyses:", videoAnalyses.length);
    console.log("  - Current Prompt Index:", currentPromptIndex);
    console.log("  - Session Data:", sessionData);
  }, []);

  const loadPrompts = async () => {
    try {
      const data = await generatePrompts();
      setPrompts(data);
    } catch (error) {
      console.error("Failed to load prompts:", error);
      alert("Failed to load coaching prompts");
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!prompts || playingAudio) return;

    setPlayingAudio(true);
    setIsPaused(false);

    try {
      await playPromptAudio(currentPromptIndex + 1);
      setTimeout(() => {
        setPlayingAudio(false);
      }, 3000);
    } catch (error) {
      console.error("Failed to play audio:", error);
      alert(
        "Could not play audio. Make sure your browser supports text-to-speech."
      );
      setPlayingAudio(false);
    }
  };

  const handlePauseResume = () => {
    if (!playingAudio) return;

    if ("speechSynthesis" in window) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    }
  };

  const handleStopAudio = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setPlayingAudio(false);
      setIsPaused(false);
    }
  };

  const handleRecordingComplete = async (audioBlob: Blob, videoBlob: Blob) => {
    setAnalyzing(true);
    try {
      // Audio processing
      setAnalysisStep("Transcribing audio...");
      const audioAnalysis = await uploadAudio(audioBlob);
      addAudioAnalysis(audioAnalysis);

      // Video processing
      setAnalysisStep("Analyzing video expressions...");
      const videoAnalysis = await analyzeVideo(videoBlob);
      addVideoAnalysis({
        ...videoAnalysis,
        timestamp: new Date().toISOString(),
      });

      setAnalysisStep("Complete!");
      setHasAnsweredCurrent(true);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze your response. Please try again.");
    } finally {
      setAnalyzing(false);
      setAnalysisStep("");
    }
  };

  const handleNextPrompt = () => {
    handleStopAudio();

    if (prompts && currentPromptIndex < prompts.questions.length - 1) {
      // Move to next question
      nextPrompt();
    } else {
      // All questions answered, generate report
      handleGenerateReport();
    }
  };

  const handleGenerateReport = async () => {
    const totalQuestions = prompts?.questions.length || 0;
    const responsesRecorded = audioAnalyses.length;

    // ✅ Validate all questions are answered
    if (responsesRecorded < totalQuestions) {
      alert(
        `⚠️ Please answer all ${totalQuestions} questions before generating the report.\n\nYou've answered ${responsesRecorded} out of ${totalQuestions} questions.`
      );
      return;
    }

    setGeneratingReport(true);
    try {
      console.log(
        `📊 Generating comprehensive report with ${responsesRecorded} responses...`
      );
      console.log("Audio analyses:", audioAnalyses);
      console.log("Video analyses:", videoAnalyses);

      const response = await generateReport();

      if (response && response.report) {
        setFinalReport(response.report);
        console.log("✅ Report generated successfully!");
        router.push("/report");
      } else {
        throw new Error("Invalid report response");
      }
    } catch (error) {
      console.error("Failed to generate report:", error);
      alert(
        "❌ Failed to generate report. Please ensure all questions were answered and try again."
      );
    } finally {
      setGeneratingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!prompts) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Failed to load coaching prompts. Please try again.</p>
            <Button onClick={() => router.push("/scenario")} className="mt-4">
              Return to Setup
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isLastPrompt = currentPromptIndex === prompts.questions.length - 1;
  const responsesRecorded = audioAnalyses.length;
  const totalQuestions = prompts.questions.length;
  const allQuestionsAnswered = responsesRecorded >= totalQuestions;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Communication Coaching Session</h1>
          <p className="text-muted-foreground">{sessionData?.scenario_type}</p>

          {/* ✅ Response Progress Indicator */}
          <div className="flex items-center justify-center gap-2 text-sm">
            {allQuestionsAnswered ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-medium">
                  All {totalQuestions} responses recorded! Ready to generate
                  report.
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground">
                <AlertCircle className="w-5 h-5" />
                <span>
                  {responsesRecorded} of {totalQuestions} responses recorded
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <SessionProgress
          currentIndex={currentPromptIndex}
          total={prompts.questions.length}
        />

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column - Prompt & Recording */}
          <div className="space-y-6">
            {/* Scenario Context (shown only on first question) */}
            {currentPromptIndex === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      📋 Scenario Context
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed">
                      {prompts.scenario_context}
                    </p>
                    {prompts.coaching_focus && (
                      <div className="mt-4">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                          Focus Areas:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {prompts.coaching_focus.map((focus, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2 py-1 bg-primary/10 rounded-full"
                            >
                              {focus}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Current Prompt */}
            <motion.div
              key={currentPromptIndex}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>
                      Prompt {currentPromptIndex + 1} of {totalQuestions}
                    </span>
                    {hasAnsweredCurrent && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    Listen carefully and respond naturally
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-lg leading-relaxed">
                    {prompts.questions[currentPromptIndex]}
                  </p>

                  {/* Audio Controls */}
                  <div className="flex gap-2">
                    {!playingAudio ? (
                      <Button
                        variant="outline"
                        onClick={handlePlayAudio}
                        disabled={isRecording}
                        className="gap-2 flex-1"
                      >
                        <Volume2 className="w-4 h-4" />
                        Listen to Prompt
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          onClick={handlePauseResume}
                          disabled={isRecording}
                          className="gap-2 flex-1"
                        >
                          {isPaused ? (
                            <>
                              <Play className="w-4 h-4" />
                              Resume
                            </>
                          ) : (
                            <>
                              <Pause className="w-4 h-4" />
                              Pause
                            </>
                          )}
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={handleStopAudio}
                          disabled={isRecording}
                          className="gap-2"
                        >
                          Stop
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recording Interface */}
            <WebcamRecorder
              onRecordingComplete={handleRecordingComplete}
              isRecording={isRecording}
              onStartRecording={() => setIsRecording(true)}
              onStopRecording={() => setIsRecording(false)}
            />

            {/* Navigation Buttons */}
            {hasAnsweredCurrent && !analyzing && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="space-y-3"
              >
                {!isLastPrompt ? (
                  <Button
                    onClick={handleNextPrompt}
                    className="w-full gap-2"
                    size="lg"
                  >
                    Next Question 
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleGenerateReport}
                    className="w-full gap-2"
                    size="lg"
                    disabled={generatingReport || !allQuestionsAnswered}
                  >
                    {generatingReport ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating Comprehensive Report...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        Generate Final Report 
                      </>
                    )}
                  </Button>
                )}

                {/* Progress Summary */}
                <div className="text-center text-sm text-muted-foreground">
                  {allQuestionsAnswered ? (
                    <p className="text-green-600 font-medium">
                      🎉 All questions answered! Click above to generate your
                      report.
                    </p>
                  ) : (
                    <p>
                      {totalQuestions - responsesRecorded - 1} more question
                      {totalQuestions - responsesRecorded - 1 !== 1
                        ? "s"
                        : ""}{" "}
                      remaining
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Status Display (NO individual analysis shown) */}
          <div>
            {analyzing ? (
              <Card>
                <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground text-center">
                    {analysisStep || "Analyzing your communication..."}
                    <br />
                    {/* <span className="text-sm">This may take 10-15 seconds</span> */}
                  </p>
                </CardContent>
              </Card>
            ) : hasAnsweredCurrent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                    <CheckCircle2 className="w-12 h-12 text-green-600 mb-4" />
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Response Recorded!
                    </h3>
                    <p className="text-sm text-green-700 text-center">
                      Your response has been analyzed and saved.
                      <br />
                      {!isLastPrompt ? (
                        <span>Click "Next Question" to continue.</span>
                      ) : (
                        <span className="font-semibold">
                          All questions complete! Generate your report to see
                          detailed feedback.
                        </span>
                      )}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card>
                <CardContent className="pt-6 flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Volume2 className="w-12 h-12 mb-4 opacity-50" />
                  <p className="text-center">
                    Record your response to this prompt
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Session Progress Summary */}
            {/* <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Session Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.from({ length: totalQuestions }).map((_, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                          idx < responsesRecorded
                            ? "bg-green-100 text-green-700"
                            : idx === currentPromptIndex
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {idx < responsesRecorded ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <span
                        className={
                          idx < responsesRecorded
                            ? "text-green-700 font-medium"
                            : idx === currentPromptIndex
                            ? "text-blue-700 font-medium"
                            : "text-gray-400"
                        }
                      >
                        Question {idx + 1}
                        {idx < responsesRecorded && " ✓"}
                        {idx === currentPromptIndex && " (Current)"}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card> */}
          </div>
        </div>
      </div>
    </div>
  );
}
