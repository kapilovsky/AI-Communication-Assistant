# 🚀 Quick Start Guide - Communication Coaching System

## Setup Instructions

### 1. Install Dependencies

Open terminal in the `frontend` folder:

```powershell
cd frontend
npm install
```

### 2. Start the Backend

In a separate terminal, navigate to backend and start it:

```powershell
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload
```

The backend should be running on `http://127.0.0.1:8000`

### 3. Start the Frontend

In the frontend terminal:

```powershell
npm run dev
```

The frontend will start on `http://localhost:3000`

### 4. Open in Browser

Navigate to: **http://localhost:3000**

## 📱 How to Use

### Step 1: Home Page
- Click "Start Coaching Session"

### Step 2: Scenario Setup (`/scenario`)
Fill out the form:
- **Scenario Type**: Choose from dropdown (Client Communication, Sprint Demo, etc.)
- **Audience Type**: Who you're addressing (Client, Manager, Team, etc.)
- **Scenario Context**: Describe the situation (optional but recommended)
- **Communication Mode**: How you're communicating (Presentation, Meeting, etc.)
- **Topic**: Specific topic to practice (optional)
- **Communication Level**: Beginner/Intermediate/Advanced

Click **"Start Communication Coaching"**

### Step 3: Coaching Session (`/session`)

For each prompt (3-5 rounds):

1. **Read the prompt** displayed on screen
2. **Click "Listen to Prompt"** to hear it via TTS (optional)
3. **Allow camera/microphone access** when prompted
4. **Click "Start Response"** to begin recording
5. **Speak naturally** for 30-60 seconds
6. **Click "Stop & Analyze"** when done
7. **View your analysis** on the right side:
   - Clarity score
   - Confidence score
   - Engagement score
   - Structure assessment
   - Tone analysis
   - Pacing feedback
   - Strengths
   - Improvement tips
8. **Click "Next Prompt"** to continue (or "Generate Final Report" on last prompt)

### Step 4: Final Report (`/report`)

Review your comprehensive coaching report:
- Overall score
- Clarity/Confidence/Engagement metrics
- Strengths identified
- Areas for improvement
- Coaching recommendations
- Next steps

**Actions:**
- "Start New Session" - Begin another coaching round
- "Back to Home" - Return to homepage

## 🎯 Tips for Best Results

1. **Be Specific**: Add detailed context in the scenario setup
2. **Speak Clearly**: Ensure good audio quality
3. **Natural Delivery**: Respond as you would in real situations
4. **Take Your Time**: Think before responding
5. **Complete All Rounds**: Full session gives better overall analysis

## 🔧 Troubleshooting

### Camera/Mic Not Working
- Check browser permissions (usually in address bar)
- Make sure no other app is using the camera
- Try refreshing the page

### Backend Connection Failed
- Ensure backend is running on `http://127.0.0.1:8000`
- Check `.env.local` has correct `NEXT_PUBLIC_API_URL`
- Verify CORS is enabled in backend

### Blank Page / Errors
- Clear browser cache
- Check browser console (F12) for errors
- Restart both frontend and backend

## 📊 Scenario Examples

### Example 1: Client Communication
```
Scenario Type: Client Communication
Audience: Client
Context: Client is unhappy about 2-week project delay
Mode: One-on-one Discussion
Topic: Project Status Update
```

### Example 2: Sprint Demo
```
Scenario Type: Sprint Demo
Audience: Team
Context: Showcasing new microservices architecture
Mode: Project Demo
Topic: Backend Architecture Changes
```

### Example 3: Leadership Pitch
```
Scenario Type: Leadership Pitch
Audience: Stakeholders
Context: Proposing new AI feature with ROI justification
Mode: Presentation
Topic: AI-Powered Analytics Feature
```

## 🎨 UI Features

- **Smooth Animations**: Framer Motion for polished interactions
- **Modern Design**: Clean, professional aesthetic
- **Real-time Feedback**: Instant analysis after each response
- **Progress Tracking**: Visual progress bar for session
- **Responsive**: Works on desktop and tablet

## 🚀 Next Steps

After completing a session:
1. Review your report thoroughly
2. Practice the recommended improvements
3. Start a new session to track progress
4. Try different scenario types
5. Gradually increase difficulty level

Enjoy your communication coaching! 🎉
