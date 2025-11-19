import os
import json
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain.schema import SystemMessage, HumanMessage

# Load environment variables
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    raise ValueError("❌ GROQ_API_KEY not found in .env.")

# Define global variable to store last communication analysis result
last_analysis_result = None  # ✅ Accessible from other files


# Define Pydantic Schemas for Communication Coaching Evaluation
class CommunicationEvaluation(BaseModel):
    category: str
    score: float
    feedback: str
    improvement_tip: str


class CommunicationFeedback(BaseModel):
    evaluation: List[CommunicationEvaluation]
    overall_summary: str
    actionable_suggestions: List[str]
    strengths: List[str]
    confidence_level: str


# Define system instruction for Communication Coaching
system_instruction_text = (
    "You are an expert communication coach specializing in workplace and professional communication. "
    "Your role is to evaluate spoken communication responses across multiple dimensions that matter in real-world scenarios. "
    "Evaluate the response on these specific criteria:\n\n"
    "1. **Clarity** - Is the message clear, well-structured, and easy to follow?\n"
    "2. **Confidence** - Does the speaker sound confident, assertive, and self-assured?\n"
    "3. **Engagement** - Is the delivery engaging, interesting, and likely to hold attention?\n"
    "4. **Structure** - Is the response well-organized with clear beginning, middle, and end?\n"
    "5. **Tone** - Is the tone appropriate for the scenario and audience?\n"
    "6. **Pacing** - Is the speaking pace appropriate - not too fast or too slow?\n\n"
    "Provide constructive, actionable feedback in a supportive coaching tone. Focus on both strengths and growth areas. "
    "Your response must strictly follow the provided JSON schema below:\n\n"
    "Schema:\n"
    "{\n"
    "  'evaluation': [\n"
    "    {'category': str, 'score': float (0-10), 'feedback': str, 'improvement_tip': str}\n"
    "  ],\n"
    "  'overall_summary': str,\n"
    "  'actionable_suggestions': [str],\n"
    "  'strengths': [str],\n"
    "  'confidence_level': str (one of: 'High', 'Medium', 'Low')\n"
    "}"
)


# --- Main Function ---
def analyze_technical_answer(transcript_text: str) -> dict:
    """
    Evaluate a communication response using Groq (ChatGroq model)
    Analyzes clarity, confidence, engagement, structure, tone, and pacing.
    Returns structured JSON adhering to CommunicationFeedback schema.
    """
    global last_analysis_result  # ✅ Update global result

    try:
        # Initialize ChatGroq model
        model = ChatGroq(
            temperature=0.5, model_name="groq/compound", groq_api_key=api_key
        )

        # Compose the coaching evaluation prompt
        human_prompt = (
            f"Evaluate this communication response as a professional communication coach. "
            f"Analyze it across these dimensions: Clarity, Confidence, Engagement, Structure, Tone, and Pacing.\n\n"
            f"Consider:\n"
            f"- Is the message clear and well-articulated?\n"
            f"- Does the speaker demonstrate confidence?\n"
            f"- Is the delivery engaging and compelling?\n"
            f"- Is there a logical structure and flow?\n"
            f"- Is the tone appropriate for professional communication?\n"
            f"- Is the pacing natural and easy to follow?\n\n"
            f"Provide the results in **strict JSON format** as per the schema.\n\n"
            f"Communication Response:\n{transcript_text}"
        )

        # Send prompt
        messages = [
            SystemMessage(content=system_instruction_text),
            HumanMessage(content=human_prompt),
        ]

        response = model.invoke(messages)
        response_text = response.content.strip()

        # Clean up code fences if LLM includes them
        if response_text.startswith("```json"):
            response_text = (
                response_text.replace("```json", "").replace("```", "").strip()
            )

        # Try parsing JSON
        try:
            response_data = json.loads(response_text)
        except json.JSONDecodeError as e:
            print(f"❌ JSON Parsing Error: {e}")
            last_analysis_result = {"error": "Invalid JSON from Groq."}
            return last_analysis_result

        # Validate with Pydantic schema
        feedback = CommunicationFeedback(**response_data)
        last_analysis_result = feedback.model_dump()  # ✅ Save result globally
        return last_analysis_result

    except Exception as e:
        print(f"❌ General Error: {e}")
        last_analysis_result = {"error": str(e)}
        return last_analysis_result
