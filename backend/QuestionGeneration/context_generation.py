from ddgs import DDGS
import json
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain.schema import SystemMessage, HumanMessage

# Load environment variables
load_dotenv()
api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    raise ValueError("❌ GROQ_API_KEY not found in .env.")

# Global variable to store last generated coaching prompts
last_questions_result = None


# Pydantic Schema for Communication Coaching Prompts
class PromptSet(BaseModel):
    questions: List[str]  # Keeping 'questions' key for backward compatibility
    summary: str
    scenario_context: str


# System instruction for Communication Coaching
system_instruction_text = (
    "You are an expert communication coach specializing in workplace and professional communication scenarios. "
    "Your role is to create realistic, progressive communication coaching prompts that help employees practice and improve their communication skills. "
    "Generate prompts that simulate real-world workplace scenarios where clear, confident, and effective communication is essential. "
    "Each prompt should feel natural, challenging, and relevant to the specific scenario type and audience. "
    "Focus on helping users practice: clarity, confidence, structure, engagement, tone, and pacing. "
    "The prompts should build progressively - starting with the main scenario, then adding follow-up challenges or questions that deepen the interaction."
)

# Fallback prompts if Groq output is invalid
FALLBACK_QUESTIONS = {
    "questions": [
        "You need to explain to your team why a project deadline has been extended by two weeks. Walk us through how you would communicate this update.",
        "A client has expressed concerns about the progress of their project. Present a status update that addresses their concerns while maintaining their confidence.",
        "You've just completed a sprint and need to demo the new features to stakeholders. Present the key highlights and value delivered.",
        "Your manager has asked you to explain a technical concept (like microservices or API design) to a non-technical audience. How would you explain it clearly?",
        "A team member disagrees with your approach on a project. Navigate this conversation while maintaining respect and finding common ground.",
    ],
    "summary": "These scenarios help you practice essential workplace communication skills including status updates, explanations, presentations, and conflict resolution.",
    "scenario_context": "General workplace communication practice covering common professional scenarios.",
}


def generate_interview_questions(
    job_role: str,  # Maps to scenario_type
    company_name: str,  # Maps to audience_type
    job_description: Optional[str] = None,  # Maps to scenario_context
    other_details: Optional[str] = None,  # Maps to communication_mode
    resume_text: Optional[str] = None,  # Maps to background_content
) -> dict:
    """
    Generate communication coaching prompts based on scenario parameters.

    Parameters (mapped from new system):
    - job_role: scenario_type (e.g., 'Client Communication', 'Sprint Demo')
    - company_name: audience_type (e.g., 'Client', 'Team', 'Stakeholders')
    - job_description: scenario_context (detailed context about the scenario)
    - other_details: communication_mode (e.g., 'Presentation', 'Meeting')
    - resume_text: background_content (additional context document)
    """
    global last_questions_result

    if not job_role:
        last_questions_result = {"error": "Missing scenario type."}
        return last_questions_result

    try:
        # Step 1: Search online for communication scenario best practices
        scenario_type = job_role  # scenario_type
        audience_type = company_name  # audience_type

        query = f"effective communication {scenario_type} best practices"
        if audience_type and audience_type != "General":
            query += f" with {audience_type}"

        search_context = ""
        if not job_description or len(job_description) < 50:
            with DDGS() as ddgs:
                search_results_raw = ddgs.text(query, max_results=2)
            search_context = "\n".join(
                [
                    item.get("body", "")
                    for item in search_results_raw
                    if item.get("body")
                ]
            )
            if not search_context.strip():
                search_context = (
                    "No additional context found. Using scenario parameters."
                )
        else:
            search_context = (
                "Detailed scenario context provided. Focusing on specific use case."
            )

        # Step 2: Build communication coaching prompt
        scenario_context = (
            job_description if job_description != "No context provided" else ""
        )
        communication_mode = other_details if other_details else "General discussion"
        background_content = resume_text

        prompt = (
            f"Scenario Type: {scenario_type}\n"
            f"Audience: {audience_type}\n"
            f"Communication Mode: {communication_mode}\n"
            f"Scenario Context: {scenario_context}\n"
        )

        if background_content and background_content.strip():
            truncated_background = background_content[
                : min(len(background_content), 2000)
            ]
            prompt += f"Additional Background:\n{truncated_background}\n\n"

        prompt += (
            f"Reference Information:\n{search_context}\n\n"
            f"Generate exactly 5 progressive communication coaching prompts that simulate a realistic {scenario_type} scenario with {audience_type}.\n\n"
            f"Prompt Structure:\n"
            f"1. Opening prompt - Set the scene and initial communication challenge\n"
            f"2. Follow-up prompt - Add a question or reaction that requires adaptation\n"
            f"3. Challenging prompt - Introduce a complication or difficult question\n"
            f"4. Clarification prompt - Request more detail or address concerns\n"
            f"5. Closing prompt - Wrap up and summarize key points\n\n"
            f"Guidelines:\n"
            f"- Make prompts conversational and realistic\n"
            f"- Simulate natural workplace scenarios\n"
            f"- Include specific details that make the scenario feel authentic\n"
            f"- Challenge clarity, confidence, structure, and adaptability\n"
            f"- Keep prompts focused on communication skills, not technical correctness\n\n"
            f"Also provide:\n"
            f"- A brief 2-3 sentence 'summary' of what this coaching session focuses on\n"
            f"- A 'scenario_context' that describes the overall situation being practiced\n\n"
            f"Return your answer strictly in this JSON format:\n"
            "```json\n"
            "{\n"
            '  "questions": ["prompt1", "prompt2", "prompt3", "prompt4", "prompt5"],\n'
            '  "summary": "summary of coaching focus",\n'
            '  "scenario_context": "description of the scenario"\n'
            "}\n"
            "```"
        )

        # Step 3: Initialize Groq model
        model = ChatGroq(
            temperature=0.8,  # Higher temperature for more creative coaching scenarios
            model_name="groq/compound",
            groq_api_key=api_key,
        )

        messages = [
            SystemMessage(content=system_instruction_text),
            HumanMessage(content=prompt),
        ]

        # Step 4: Groq call
        response = model.invoke(messages)
        response_text = response.content.strip()

        # Remove code fences if any
        if response_text.startswith("```json"):
            response_text = (
                response_text.replace("```json", "").replace("```", "").strip()
            )

        # --- JSON repair helper ---
        def try_parse_json(raw: str):
            try:
                return json.loads(raw)
            except json.JSONDecodeError:
                if "}" in raw:
                    raw = raw[: raw.rfind("}") + 1]  # truncate to last complete brace
                    try:
                        return json.loads(raw)
                    except Exception:
                        return None
                return None

        response_data = try_parse_json(response_text)

        if not response_data:
            last_questions_result = FALLBACK_QUESTIONS
            return last_questions_result

        validated = PromptSet(**response_data)
        last_questions_result = validated.model_dump()
        return last_questions_result

    except Exception as e:
        last_questions_result = {"error": f"Unexpected error: {str(e)}"}
        return last_questions_result
