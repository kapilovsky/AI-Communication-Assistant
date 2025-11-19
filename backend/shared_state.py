import uuid
from datetime import datetime

# Current active session ID
current_session_id = None

# Store sessions by ID
sessions = (
    {}
)  # {session_id: {session_data, audio_transcripts, video_analyses, questions}}


def create_new_session():
    """Create a new session with unique ID"""
    global current_session_id
    session_id = str(uuid.uuid4())
    current_session_id = session_id

    sessions[session_id] = {
        "session_info": {},
        "audio_transcripts": {},
        "video_analyses": {},
        "questions_generated": None,
        "created_at": datetime.utcnow().isoformat(),
    }

    print(f"✅ New session created: {session_id}")
    return session_id


def get_current_session():
    """Get current session data"""
    if current_session_id and current_session_id in sessions:
        return sessions[current_session_id]
    return None


def reset_session():
    """Reset current session"""
    global current_session_id
    if current_session_id and current_session_id in sessions:
        del sessions[current_session_id]
    current_session_id = None
    print("🔄 Session reset")


# Backward compatibility - these point to current session
@property
def stored_job_info():
    session = get_current_session()
    return session["session_info"] if session else {}


@property
def stored_audio_transcripts():
    session = get_current_session()
    return session["audio_transcripts"] if session else {}


@property
def stored_video_analyses():
    session = get_current_session()
    return session["video_analyses"] if session else {}


@property
def questions_generated():
    session = get_current_session()
    return session["questions_generated"] if session else None
