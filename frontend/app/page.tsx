import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, TrendingUp, Users, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              AI-Powered Communication Coaching
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Master Your
            <span className="block text-primary">Communication Skills</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Practice real workplace scenarios with AI feedback. Get instant
            analysis on clarity, confidence, engagement, and more.
          </p>

          <Link href="/scenario">
            <Button size="lg" className="gap-2">
              Start Coaching Session
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 pt-8">
          <div className="p-6 bg-white rounded-lg shadow-sm border space-y-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-lg">Real-Time Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Get instant feedback on your communication style with AI-powered
              analysis
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm border space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-lg">Track Progress</h3>
            <p className="text-sm text-muted-foreground">
              Monitor your improvement over time with detailed coaching reports
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm border space-y-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-lg">Realistic Scenarios</h3>
            <p className="text-sm text-muted-foreground">
              Practice client updates, demos, pitches, and difficult
              conversations
            </p>
          </div>
        </div>

        {/* Scenarios */}
        <div className="bg-white rounded-lg shadow-sm border p-8 space-y-6">
          <h2 className="text-2xl font-semibold">Popular Coaching Scenarios</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "Client Communication",
              "Sprint Demo",
              "Internal Presentation",
              "Leadership Pitch",
              "Project Explanation",
              "Difficult Conversation",
            ].map((scenario) => (
              <div
                key={scenario}
                className="flex items-center gap-3 p-4 border rounded-lg hover:border-primary transition-colors"
              >
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="font-medium">{scenario}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
