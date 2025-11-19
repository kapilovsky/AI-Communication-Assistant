# Communication Coaching System - Frontend

A modern, AI-powered communication coaching platform built with Next.js 14, TypeScript, TailwindCSS, and shadcn/ui.

## 🚀 Features

- **Scenario-Based Coaching**: Practice real workplace communication scenarios
- **Real-Time Analysis**: Get instant AI feedback on clarity, confidence, engagement, structure, tone, and pacing
- **Progressive Multi-Turn Sessions**: 3-5 rounds of coaching prompts with follow-ups
- **Video & Audio Recording**: Record responses with webcam and microphone
- **Comprehensive Reports**: Detailed coaching reports with strengths, improvements, and recommendations
- **Beautiful UI**: Modern, clean design with smooth animations

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on `http://127.0.0.1:8000`

## 🛠️ Installation

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` file (already created):

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   ├── scenario/
│   │   └── page.tsx        # Scenario setup form
│   ├── session/
│   │   └── page.tsx        # Coaching session page
│   └── report/
│       └── page.tsx        # Final report page
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── ScenarioForm.tsx    # Scenario setup form
│   ├── WebcamRecorder.tsx  # Video/audio recording
│   ├── ScoreDisplay.tsx    # Analysis results display
│   └── SessionProgress.tsx # Session progress tracker
├── lib/
│   ├── api.ts             # API client
│   ├── store.ts           # Zustand state management
│   └── utils.ts           # Utility functions
└── public/                # Static assets
```

## 🎯 Workflow

1. **Home Page** → Landing page with features
2. **Scenario Setup** (`/scenario`) → Fill out coaching scenario details
3. **Coaching Session** (`/session`) →
   - View coaching prompts one by one
   - Listen to TTS audio
   - Record video/audio responses
   - Get instant analysis feedback
   - Progress through 3-5 rounds
4. **Final Report** (`/report`) → Comprehensive coaching report

## 🔌 API Integration

The frontend connects to these backend endpoints:

- `POST /start-session` - Initialize coaching session
- `GET /generate-prompts` - Get coaching prompts
- `GET /prompt-tts/{id}` - Get audio for prompt
- `POST /upload` - Upload and analyze audio
- `POST /analyze-video` - Analyze video
- `POST /generate-report` - Generate final report

## 🎨 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Components**: shadcn/ui + Radix UI
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Icons**: Lucide React

## 🚀 Deployment

Build for production:

```bash
npm run build
npm start
```

## 📝 Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://127.0.0.1:8000)

## 🎭 Usage

1. Start your backend server first
2. Run `npm run dev`
3. Navigate to `http://localhost:3000`
4. Click "Start Coaching Session"
5. Fill out the scenario form
6. Complete 3-5 coaching rounds
7. View your comprehensive report

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT
