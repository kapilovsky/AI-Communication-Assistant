"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CommunicationAnalysis } from "@/lib/api";
import {
  TrendingUp,
  MessageSquare,
  Zap,
  Target,
  Music,
  Layout,
} from "lucide-react";

interface ScoreDisplayProps {
  analysis: CommunicationAnalysis | null;
}

const categoryIcons: Record<string, any> = {
  Clarity: MessageSquare,
  Confidence: Zap,
  Engagement: TrendingUp,
  Structure: Layout,
  Tone: Music,
  Pacing: Target,
};

const getScoreColor = (score: number) => {
  if (score >= 8) return "text-green-500";
  if (score >= 6) return "text-yellow-500";
  return "text-red-500";
};

const getProgressColor = (score: number) => {
  if (score >= 8) return "bg-green-500";
  if (score >= 6) return "bg-yellow-500";
  return "bg-red-500";
};

export default function ScoreDisplay({ analysis }: ScoreDisplayProps) {
  if (!analysis) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Record your response to see analysis
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card>
        <CardHeader>
          <CardTitle>Communication Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {analysis.evaluation.map((item, index) => {
            const Icon = categoryIcons[item.category] || MessageSquare;
            return (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="font-medium">{item.category}</span>
                  </div>
                  <span
                    className={`text-lg font-bold ${getScoreColor(item.score)}`}
                  >
                    {item.score.toFixed(1)}/10
                  </span>
                </div>
                <Progress
                  value={item.score * 10}
                  className={`h-2 ${getProgressColor(item.score)}`}
                />
                <p className="text-sm text-muted-foreground">{item.feedback}</p>
                {item.improvement_tip && (
                  <p className="text-sm text-primary italic">
                    💡 {item.improvement_tip}
                  </p>
                )}
              </motion.div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overall Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{analysis.overall_summary}</p>
        </CardContent>
      </Card>

      {analysis.strengths && analysis.strengths.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">✨ Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span className="text-sm">{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {analysis.actionable_suggestions &&
        analysis.actionable_suggestions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-blue-600">🎯 Action Items</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.actionable_suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">→</span>
                    <span className="text-sm">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

      {analysis.confidence_level && (
        <Card>
          <CardHeader>
            <CardTitle>Confidence Level</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              <span className="text-lg font-semibold">
                {analysis.confidence_level}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
