import os
import json
from dotenv import load_dotenv
from langchain_groq import ChatGroq

from ReportGeneration.Retriever.retriever import ContextRetriever
from ReportGeneration.Query.query_generation import QueryGenerator
from shared_state import (
    stored_job_info,
    stored_audio_transcripts,
    stored_video_analyses,  # ✅ Changed from stored_video_analysis to stored_video_analyses
    questions_generated,
)

# Load environment variables
load_dotenv()

# --- Initialize ChatGroq for Communication Coaching Report ---
llm = ChatGroq(
    model="groq/compound",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.5,  # Slightly higher for more coaching-focused language
    max_tokens=3072,  # More tokens for comprehensive coaching feedback
)

# --- Communication Coaching Report System Instruction ---
system_instruction_text = """
You are an expert communication coach specializing in professional workplace communication.
You must create a comprehensive and actionable JSON report analyzing an employee's communication coaching session.

You will analyze:
- Retrieved knowledge base context (communication best practices and workplace communication insights)
- Session information (scenario type, audience, communication mode)
- Coaching prompts presented to the user
- Audio transcript and communication analysis (clarity, confidence, structure, tone, pacing)
- Video emotion and engagement analysis

Output Format (strict JSON):
{
  "session_summary": "Brief overview of the coaching session and scenario practiced",
  "clarity_score": "Score and assessment of message clarity and articulation",
  "confidence_score": "Assessment of speaker confidence and assertiveness",
  "engagement_score": "Evaluation of delivery engagement and audience connection",
  "structure_assessment": "Analysis of organization and logical flow",
  "tone_analysis": "Evaluation of tone appropriateness and emotional intelligence",
  "pacing_feedback": "Assessment of speaking pace and rhythm",
  "strengths": ["Identified strength 1", "Identified strength 2", "Identified strength 3"],
  "areas_for_improvement": ["Area 1 with specific recommendation", "Area 2 with specific recommendation"],
  "confidence_trend": "Overall confidence progression throughout the session",
  "clarity_trend": "How clarity improved or varied across responses",
  "coaching_recommendations": ["Actionable recommendation 1", "Actionable recommendation 2", "Actionable recommendation 3"],
  "overall_score": "Numerical score out of 100 with brief justification",
  "next_steps": "Specific guidance for continued practice and improvement"
}

Rules:
- Use encouraging, constructive coaching language
- Be specific and actionable in all feedback
- Focus on communication effectiveness, not technical correctness
- Highlight both strengths and growth opportunities
- Provide concrete examples from the session when possible
- Return JSON only, no extra text
"""


# --- Function to Generate Communication Coaching Report ---
def generate_interview_report():
    """
    Generate a comprehensive communication coaching report based on:
    - Coaching session information
    - Communication prompts presented
    - Audio communication analysis
    - Video engagement analysis
    - Retrieved best practices from knowledge base
    """
    try:
        # Step 1: Generate query for communication coaching insights
        query_gen = QueryGenerator()
        expanded_query = query_gen.generate(
            "Generate communication coaching insights focusing on clarity, confidence, "
            "engagement, structure, tone, and pacing in workplace communication scenarios"
        )

        # Step 2: Retrieve relevant communication coaching context
        retriever = ContextRetriever()
        context_chunks = retriever.retrieve(expanded_query)

        formatted_chunks = "\n\n".join(
            [
                f"Source: {chunk['source']} | Page: {chunk['page']}\n{chunk['text']}"
                for chunk in context_chunks
            ]
        )

        # Step 3: Construct coaching report prompt
        prompt = f"""
{system_instruction_text}

=== Communication Best Practices Context ===
{formatted_chunks}

=== Coaching Session Information ===
{stored_job_info}

=== Coaching Prompts Presented ===
{questions_generated}

=== Audio Communication Analysis ===
{stored_audio_transcripts}

=== Video Engagement & Emotion Analysis ===
{stored_video_analyses}

Now generate a comprehensive communication coaching report in strict JSON format following the schema above.
Focus on actionable feedback that helps the user improve their professional communication skills.
"""

        # Step 4: Generate response using ChatGroq
        response = llm.invoke(prompt)
        text_output = response.content.strip()

        # Step 5: Try to parse JSON
        try:
            return json.loads(text_output)
        except json.JSONDecodeError:
            # Handle cases where model adds extra text
            json_str = text_output[text_output.find("{") : text_output.rfind("}") + 1]
            return json.loads(json_str)

    except Exception as e:
        print(f"❌ Error generating communication coaching report: {e}")
        return None
