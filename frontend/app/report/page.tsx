"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useSessionStore } from "@/lib/store";
import {
  Home,
  TrendingUp,
  Award,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Loader2,
} from "lucide-react";

export default function ReportPage() {
  const router = useRouter();
  const { finalReport, sessionData, reset } = useSessionStore();

  useEffect(() => {
    if (!finalReport) {
      router.push("/scenario");
    }
  }, [finalReport, router]);

  if (!finalReport) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleStartNew = () => {
    console.log("🔄 Starting new session - clearing old data");
    reset();
    router.push("/scenario");
  };

  // Helper function to safely render arrays
  const renderList = (items: any, fallback: string = "No data available") => {
    if (!items || !Array.isArray(items) || items.length === 0) {
      return <p className="text-sm text-muted-foreground">{fallback}</p>;
    }
    return items;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <Award className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold">Communication Coaching Report</h1>
          <p className="text-lg text-muted-foreground">
            {sessionData?.user_name || "Your"} comprehensive analysis and
            coaching feedback
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>{sessionData?.scenario_type}</span>
            <span>•</span>
            <span>{sessionData?.audience_type}</span>
          </div>
        </motion.div>

        {/* Overall Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl">Overall Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold text-primary mb-2">
                {finalReport.overall_score || "N/A"}
              </div>
              <p className="text-muted-foreground">
                {finalReport.session_summary ||
                  "Coaching session completed successfully."}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-3 gap-4"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Clarity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">
                {finalReport.clarity_score || "N/A"}
              </p>
              {finalReport.clarity_trend && (
                <p className="text-xs text-muted-foreground mt-1">
                  {finalReport.clarity_trend}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Confidence</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">
                {finalReport.confidence_score || "N/A"}
              </p>
              {finalReport.confidence_trend && (
                <p className="text-xs text-muted-foreground mt-1">
                  {finalReport.confidence_trend}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Engagement</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">
                {finalReport.engagement_score || "N/A"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Analysis */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                {finalReport.strengths &&
                Array.isArray(finalReport.strengths) &&
                finalReport.strengths.length > 0 ? (
                  <ul className="space-y-3">
                    {finalReport.strengths.map(
                      (strength: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5 flex-shrink-0">
                            ✓
                          </span>
                          <span className="text-sm">{strength}</span>
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Continue practicing to identify your strengths
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  Areas for Improvement
                </CardTitle>
              </CardHeader>
              <CardContent>
                {finalReport.areas_for_improvement &&
                Array.isArray(finalReport.areas_for_improvement) &&
                finalReport.areas_for_improvement.length > 0 ? (
                  <ul className="space-y-3">
                    {finalReport.areas_for_improvement.map(
                      (area: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5 flex-shrink-0">
                            →
                          </span>
                          <span className="text-sm">{area}</span>
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Great work! Keep practicing to refine your skills.
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Additional Assessments */}
        {(finalReport.structure_assessment ||
          finalReport.tone_analysis ||
          finalReport.pacing_feedback) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            {finalReport.structure_assessment && (
              <Card>
                <CardHeader>
                  <CardTitle>Structure Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">
                    {finalReport.structure_assessment}
                  </p>
                </CardContent>
              </Card>
            )}

            {finalReport.tone_analysis && (
              <Card>
                <CardHeader>
                  <CardTitle>Tone Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">
                    {finalReport.tone_analysis}
                  </p>
                </CardContent>
              </Card>
            )}

            {finalReport.pacing_feedback && (
              <Card>
                <CardHeader>
                  <CardTitle>Pacing Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">
                    {finalReport.pacing_feedback}
                  </p>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}

        {/* Coaching Recommendations */}
        {finalReport.coaching_recommendations &&
          Array.isArray(finalReport.coaching_recommendations) &&
          finalReport.coaching_recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    Coaching Recommendations
                  </CardTitle>
                  <CardDescription>
                    Action items to enhance your communication skills
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {finalReport.coaching_recommendations.map(
                      (recommendation: string, index: number) => (
                        <li key={index} className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-xs font-semibold text-purple-600">
                            {index + 1}
                          </div>
                          <span className="text-sm pt-0.5">
                            {recommendation}
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-primary" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed mb-6">
                {finalReport.next_steps ||
                  "Continue practicing your communication skills in different scenarios. Each session will help you improve your clarity, confidence, and engagement."}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleStartNew} className="gap-2 flex-1">
                  <Sparkles className="w-4 h-4" />
                  Start New Session
                </Button>
                <Link href="/" className="flex-1">
                  <Button variant="outline" className="gap-2 w-full">
                    <Home className="w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Session Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-sm">Session Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Scenario</p>
                  <p className="font-medium">
                    {sessionData?.scenario_type || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Audience</p>
                  <p className="font-medium">
                    {sessionData?.audience_type || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Mode</p>
                  <p className="font-medium">
                    {sessionData?.communication_mode || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Topic</p>
                  <p className="font-medium">
                    {sessionData?.topic || "General"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
