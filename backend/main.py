from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Header
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import os
import io
import docx
from PyPDF2 import PdfReader
from datetime import datetime

# --- Internal imports ---
from AudioAnalyser.services.audio_transcript import (
    upload_to_assemblyai,
    transcribe_and_poll,
)
from AudioAnalyser.services.evaluation import analyze_technical_answer
from VideoAnalyser.video_processing import process_video
from ReportGeneration.connection import generate_interview_report
from QuestionGeneration.context_generation import (
    generate_interview_questions as generate_coaching_prompts,
)
import shared_state

# Initialize FastAPI
app = FastAPI()

# Allow all origins (adjust for production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Helper to get session from header ---
def get_session_id(session_id: Optional[str] = Header(None, alias="X-Session-ID")):
    """Extract session ID from header"""
    if not session_id:
        raise HTTPException(
            status_code=400, detail="Session ID required in X-Session-ID header"
        )

    if session_id not in shared_state.sessions:
        raise HTTPException(
            status_code=404, detail="Session not found. Please start a new session."
        )

    shared_state.current_session_id = session_id
    return session_id


# --- Resume Parsing Helpers ---
async def extract_text_from_docx(file_content: bytes) -> str:
    try:
        doc = docx.Document(io.BytesIO(file_content))
        return "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
        return ""


async def extract_text_from_pdf(file_content: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_content))
        return "\n".join(
            [page.extract_text() for page in reader.pages if page.extract_text()]
        )
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return ""


# --- Health Check ---
@app.get("/")
def healthy():
    return {"healthy": "Communication Coaching API working ✅"}


# --- Start Communication Coaching Session ---
@app.post("/start-session")
async def start_session(
    user_name: str = Form("Anonymous"),
    scenario_type: str = Form(...),
    audience_type: str = Form("General"),
    scenario_context: str = Form("No context provided"),
    communication_mode: str = Form("Presentation"),
    topic: Optional[str] = Form(None),
    background_file: Optional[UploadFile] = File(None),
):
    """
    Start a new communication coaching session with unique session ID.
    """
    # ✅ Create new session
    session_id = shared_state.create_new_session()

    background_content = None
    if background_file:
        file_extension = os.path.splitext(background_file.filename)[1].lower()
        file_content_bytes = await background_file.read()

        if file_extension == ".pdf":
            background_content = await extract_text_from_pdf(file_content_bytes)
        elif file_extension == ".docx":
            background_content = await extract_text_from_docx(file_content_bytes)
        elif file_extension == ".txt":
            try:
                background_content = file_content_bytes.decode("utf-8")
            except UnicodeDecodeError:
                background_content = file_content_bytes.decode(
                    "latin-1", errors="ignore"
                )

    # ✅ Store session data
    session = shared_state.get_current_session()
    session["session_info"] = {
        "user_name": user_name,
        "scenario_type": scenario_type,
        "audience_type": audience_type,
        "scenario_context": scenario_context,
        "communication_mode": communication_mode,
        "topic": topic,
        "background_content": background_content,
    }

    return {
        "message": "✅ Communication coaching session initialized",
        "session_id": session_id,  # ✅ Return session ID to frontend
        "data": session["session_info"],
    }


# --- Retrieve Saved Session Info ---
@app.get("/get-session-info")
async def get_session_info(session_id: str = Header(..., alias="X-Session-ID")):
    """
    Retrieve the current communication coaching session information.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()

    if session and session["session_info"]:
        return {"session_info": session["session_info"]}
    return {"message": "❌ No session info saved yet."}


# --- Generate Communication Coaching Prompts ---
@app.get("/generate-prompts")
async def generate_prompts_endpoint(
    session_id: str = Header(..., alias="X-Session-ID")
):
    """
    Generate multi-turn communication coaching prompts based on the selected scenario.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()
    details = session["session_info"]

    if not details:
        raise HTTPException(
            status_code=400,
            detail="Session info not set. Please use /start-session first.",
        )

    prompts = generate_coaching_prompts(
        job_role=details.get("scenario_type"),
        company_name=details.get("audience_type"),
        job_description=details.get("scenario_context"),
        other_details=details.get("communication_mode"),
        resume_text=details.get("background_content"),
    )

    session["questions_generated"] = prompts
    return prompts


# --- Upload and Analyze Audio ---
@app.post("/upload")
async def upload_audio(
    audio: UploadFile = File(...), session_id: str = Header(..., alias="X-Session-ID")
):
    """
    Analyze user's audio response for communication effectiveness.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()

    try:
        audio_url = upload_to_assemblyai(audio.file)
        transcript_text = transcribe_and_poll(audio_url)
        print(f"Transcript: {transcript_text}")
        communication_analysis = analyze_technical_answer(transcript_text)

        timestamp = datetime.utcnow().isoformat()
        session["audio_transcripts"][timestamp] = {
            "transcription": transcript_text,
            "communication_analysis": communication_analysis,
        }

        return {
            "timestamp": timestamp,
            "transcription": transcript_text,
            "communication_analysis": communication_analysis,
            "session_info_used": session["session_info"],
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Analyze Video ---
@app.post("/analyze-video")
async def analyze_video(
    video: UploadFile = File(...), session_id: str = Header(..., alias="X-Session-ID")
):
    """
    Analyze user's video for non-verbal communication signals.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()

    try:
        video_bytes = await video.read()
        analysis_result = process_video(video_bytes)
        timestamp = datetime.utcnow().isoformat()
        session["video_analyses"][timestamp] = analysis_result

        return {
            "message": "✅ Video communication analysis completed",
            "timestamp": timestamp,
            "total_frames": analysis_result.get("total_frames"),
            "frames_analyzed": analysis_result.get("frames_analyzed"),
            "engagement_signals": analysis_result.get("emotion_analysis"),
            "confidence_indicators": analysis_result.get("emotion_analysis"),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Generate Report ---
@app.post("/generate-report")
async def generate_report(session_id: str = Header(..., alias="X-Session-ID")):
    """
    Generate a comprehensive communication coaching report.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()

    try:
        session_info = session["session_info"]
        audio_transcripts = session["audio_transcripts"]
        video_analyses = session["video_analyses"]
        prompts = session["questions_generated"]

        if not session_info:
            raise HTTPException(
                status_code=400,
                detail="No session data found. Please start a session first.",
            )

        if not audio_transcripts:
            raise HTTPException(
                status_code=400,
                detail="No responses recorded. Please complete at least one question.",
            )

        # Generate the comprehensive report
        report = generate_interview_report()

        if report:
            return {
                "message": "✅ Communication coaching report generated successfully",
                "report": report,
                "report_type": "communication_coaching",
                "session_summary": {
                    "scenario_type": session_info.get("scenario_type"),
                    "audience_type": session_info.get("audience_type"),
                    "total_prompts": (
                        len(prompts.get("questions", [])) if prompts else 0
                    ),
                    "responses_recorded": len(audio_transcripts),
                    "user_name": session_info.get("user_name"),
                },
            }

        raise HTTPException(
            status_code=500, detail="❌ Failed to generate coaching report"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- Get Prompt Text ---
@app.get("/prompt-text/{prompt_id}")
async def get_prompt_text(
    prompt_id: int, session_id: str = Header(..., alias="X-Session-ID")
):
    """
    Get the text of a specific communication coaching prompt.
    """
    get_session_id(session_id)
    session = shared_state.get_current_session()
    prompts_data = session["questions_generated"]

    if not prompts_data:
        raise HTTPException(
            status_code=400, detail="No coaching prompts generated yet."
        )

    prompts_list = prompts_data.get("questions", [])
    if prompt_id < 1 or prompt_id > len(prompts_list):
        raise HTTPException(status_code=404, detail="Invalid prompt ID")

    return {
        "prompt_id": prompt_id,
        "text": prompts_list[prompt_id - 1],
    }
