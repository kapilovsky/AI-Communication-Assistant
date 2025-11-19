"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Camera, CameraOff, Mic, MicOff, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface WebcamRecorderProps {
  onRecordingComplete: (audioBlob: Blob, videoBlob: Blob) => void;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

export default function WebcamRecorder({
  onRecordingComplete,
  isRecording,
  onStartRecording,
  onStopRecording,
}: WebcamRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const videoChunksRef = useRef<Blob[]>([]);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    startPreview();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startPreview = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing media devices:", error);
      alert("Could not access camera/microphone");
    }
  };

  const handleStartRecording = () => {
    if (!stream) return;

    audioChunksRef.current = [];
    videoChunksRef.current = [];

    // ✅ Create separate recorders with better codec support
    const audioStream = new MediaStream(stream.getAudioTracks());
    const videoStream = new MediaStream(stream.getVideoTracks());

    // ✅ Use more compatible formats
    const audioMimeType = MediaRecorder.isTypeSupported(
      "audio/webm;codecs=opus"
    )
      ? "audio/webm;codecs=opus"
      : "audio/webm";

    const videoMimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
      ? "video/webm;codecs=vp8"
      : "video/webm";

    const audioRecorder = new MediaRecorder(audioStream, {
      mimeType: audioMimeType,
    });

    const videoRecorder = new MediaRecorder(videoStream, {
      mimeType: videoMimeType,
      videoBitsPerSecond: 2500000, // 2.5 Mbps for better quality
    });

    audioRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        audioChunksRef.current.push(e.data);
      }
    };

    videoRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        videoChunksRef.current.push(e.data);
      }
    };

    audioRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: "audio/webm",
      });
      const videoBlob = new Blob(videoChunksRef.current, {
        type: "video/webm",
      });

      console.log("✅ Audio blob size:", audioBlob.size);
      console.log("✅ Video blob size:", videoBlob.size);

      onRecordingComplete(audioBlob, videoBlob);
    };

    videoRecorder.onstop = () => {
      // Video stopped, audio will trigger the callback
    };

    // ✅ Start both recorders
    audioRecorder.start(1000); // Collect data every second
    videoRecorder.start(1000);

    audioRecorderRef.current = audioRecorder;
    videoRecorderRef.current = videoRecorder;

    onStartRecording();
  };

  const handleStopRecording = () => {
    if (
      audioRecorderRef.current &&
      audioRecorderRef.current.state !== "inactive"
    ) {
      audioRecorderRef.current.stop();
    }

    if (
      videoRecorderRef.current &&
      videoRecorderRef.current.state !== "inactive"
    ) {
      videoRecorderRef.current.stop();
    }

    onStopRecording();
  };

  const toggleCamera = () => {
    if (stream) {
      stream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setCameraEnabled(!cameraEnabled);
    }
  };

  const toggleMic = () => {
    if (stream) {
      stream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setMicEnabled(!micEnabled);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        {!cameraEnabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <CameraOff className="w-12 h-12 text-gray-400" />
          </div>
        )}
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-4 right-4 flex items-center gap-2 bg-red-500 text-white px-3 py-1.5 rounded-full"
          >
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-sm font-medium">
              {formatTime(recordingTime)}
            </span>
          </motion.div>
        )}
      </div>

      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleCamera}
          disabled={isRecording}
        >
          {cameraEnabled ? (
            <Camera className="h-4 w-4" />
          ) : (
            <CameraOff className="h-4 w-4" />
          )}
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={toggleMic}
          disabled={isRecording}
        >
          {micEnabled ? (
            <Mic className="h-4 w-4" />
          ) : (
            <MicOff className="h-4 w-4" />
          )}
        </Button>

        {!isRecording ? (
          <Button size="lg" onClick={handleStartRecording} className="px-8">
            <Video className="mr-2 h-4 w-4" />
            Start Response
          </Button>
        ) : (
          <Button
            size="lg"
            variant="destructive"
            onClick={handleStopRecording}
            className="px-8"
          >
            <VideoOff className="mr-2 h-4 w-4" />
            Stop & Analyze
          </Button>
        )}
      </div>
    </Card>
  );
}
