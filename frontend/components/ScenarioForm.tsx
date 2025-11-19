"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { startSession } from "@/lib/api";
import { useSessionStore } from "@/lib/store";
import { Loader2, Sparkles } from "lucide-react";

export default function ScenarioForm() {
  const router = useRouter();
  const { setSessionData, reset } = useSessionStore(); // ✅ Get reset function
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    user_name: "",
    scenario_type: "",
    audience_type: "",
    scenario_context: "",
    communication_mode: "",
    topic: "",
    communication_level: "intermediate",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ✅ Clear old session data FIRST
      reset();
      console.log("🔄 Old session data cleared");

      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });

      const response = await startSession(data);
      console.log("✅ New session created:", response.session_id);

      setSessionData(response.data);
      router.push("/session");
    } catch (error) {
      console.error("Failed to start session:", error);
      alert("Failed to start session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <CardTitle className="text-3xl">
              Start Your Coaching Session
            </CardTitle>
          </div>
          <CardDescription>
            Set up your communication coaching scenario and let AI help you
            practice and improve
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="user_name">Your Name (Optional)</Label>
              <Input
                id="user_name"
                placeholder="Enter your full name"
                value={formData.user_name}
                onChange={(e) =>
                  setFormData({ ...formData, user_name: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scenario_type">
                Scenario Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.scenario_type}
                onValueChange={(value) =>
                  setFormData({ ...formData, scenario_type: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a scenario" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Client Communication">
                    Client Communication
                  </SelectItem>
                  <SelectItem value="Project Explanation">
                    Project Explanation
                  </SelectItem>
                  <SelectItem value="Sprint Demo">Sprint Demo</SelectItem>
                  <SelectItem value="Internal Presentation">
                    Internal Presentation
                  </SelectItem>
                  <SelectItem value="Leadership Pitch">
                    Leadership Pitch
                  </SelectItem>
                  <SelectItem value="Difficult Conversation">
                    Difficult Conversation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="audience_type">Audience Type</Label>
              <Select
                value={formData.audience_type}
                onValueChange={(value) =>
                  setFormData({ ...formData, audience_type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Who are you addressing?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Client">Client</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="Team">Team</SelectItem>
                  <SelectItem value="Stakeholders">Stakeholders</SelectItem>
                  <SelectItem value="Cross-Functional Group">
                    Cross-Functional Group
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scenario_context">
                Scenario Context (Optional)
              </Label>
              <Textarea
                id="scenario_context"
                placeholder="Describe the situation... e.g. 'Client unhappy about delay', 'Explaining microservices to a non-tech manager'"
                rows={4}
                value={formData.scenario_context}
                onChange={(e) =>
                  setFormData({ ...formData, scenario_context: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="communication_mode">Mode of Communication</Label>
              <Select
                value={formData.communication_mode}
                onValueChange={(value) =>
                  setFormData({ ...formData, communication_mode: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Presentation">Presentation</SelectItem>
                  <SelectItem value="One-on-one Discussion">
                    One-on-one Discussion
                  </SelectItem>
                  <SelectItem value="Team Meeting">Team Meeting</SelectItem>
                  <SelectItem value="Project Demo">Project Demo</SelectItem>
                  <SelectItem value="Concept Explanation">
                    Concept Explanation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">
                Topic You Want to Practice (Optional)
              </Label>
              <Input
                id="topic"
                placeholder="e.g., Explain microservices, Present sprint summary, Pitch new feature"
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="communication_level">Communication Level</Label>
              <Select
                value={formData.communication_level}
                onValueChange={(value) =>
                  setFormData({ ...formData, communication_level: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!formData.scenario_type || loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Initializing Session...
                </>
              ) : (
                "Start Communication Coaching"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
