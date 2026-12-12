"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, ShieldCheck, Sparkles, Star } from "lucide-react";

type FocusState = "standby" | "loading" | "focused" | "away" | "error";

const CHEER_MESSAGES = [
  "Awesome focus, superstar! Keep watching! 🌟",
  "Your eyes are right on the lesson! Robot Buddy is proud! 🤖💙",
  "Great concentration! Tap 'Listen' on a card next! 🎧",
  "You're doing amazing! Ready to earn 3 speaking stars? ⭐",
];

export default function RobotBuddyMonitor({
  speakingStars,
  onFocusScoreChange,
  robotReaction,
}: {
  speakingStars: number;
  onFocusScoreChange: (score: number) => void;
  robotReaction?: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<{
    detectForVideo: (
      video: HTMLVideoElement,
      timestamp: number
    ) => { detections: Array<unknown> };
    close?: () => void;
  } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const awayTicksRef = useRef(0);
  const totalTicksRef = useRef(0);
  const focusedTicksRef = useRef(0);

  const [cameraOn, setCameraOn] = useState(false);
  const [focusState, setFocusState] = useState<FocusState>("standby");
  const [focusPercent, setFocusPercent] = useState<number>(100);
  const [detectorMode, setDetectorMode] = useState<"mediapipe" | "motion">(
    "mediapipe"
  );
  const [messageIndex, setMessageIndex] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (detectorRef.current?.close) {
      try {
        detectorRef.current.close();
      } catch {
        // ignore close errors
      }
      detectorRef.current = null;
    }
    setCameraOn(false);
    setFocusState("standby");
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (focusState !== "focused") return;
    const id = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % CHEER_MESSAGES.length);
    }, 6500);
    return () => clearInterval(id);
  }, [focusState]);

  async function startCamera() {
    setCameraError(null);
    setFocusState("loading");

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraError(
        "Webcam is not supported in this browser. You can still study with Robot Buddy!"
      );
      setFocusState("error");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Load lightweight client-side MediaPipe FaceDetector
      let useMediaPipe = false;
      try {
        const vision = await import("@mediapipe/tasks-vision");
        const filesetResolver = await vision.FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
        );
        const faceDetector = await vision.FaceDetector.createFromOptions(
          filesetResolver,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            minDetectionConfidence: 0.45,
          }
        );
        detectorRef.current = faceDetector;
        setDetectorMode("mediapipe");
        useMediaPipe = true;
      } catch {
        // Graceful fallback if offline / CDN unreachable
        setDetectorMode("motion");
      }

      setFocusState("focused");
      totalTicksRef.current = 0;
      focusedTicksRef.current = 0;
      awayTicksRef.current = 0;

      // Lightweight fallback brightness/presence canvas
      const probeCanvas = document.createElement("canvas");
      probeCanvas.width = 48;
      probeCanvas.height = 36;
      const probeCtx = probeCanvas.getContext("2d");

      intervalRef.current = setInterval(() => {
        const videoEl = videoRef.current;
        if (!videoEl || videoEl.readyState < 2) return;

        let faceDetected = true;

        if (useMediaPipe && detectorRef.current) {
          try {
            const result = detectorRef.current.detectForVideo(
              videoEl,
              performance.now()
            );
            faceDetected = result.detections.length > 0;
          } catch {
            faceDetected = true;
          }
        } else if (probeCtx) {
          probeCtx.drawImage(videoEl, 0, 0, 48, 36);
          const pixels = probeCtx.getImageData(0, 0, 48, 36).data;
          let brightnessSum = 0;
          for (let i = 0; i < pixels.length; i += 16) {
            brightnessSum += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
          }
          const avgBrightness = brightnessSum / (pixels.length / 16);
          faceDetected = avgBrightness > 18;
        }

        totalTicksRef.current += 1;
        if (faceDetected) {
          awayTicksRef.current = 0;
          focusedTicksRef.current += 1;
          setFocusState("focused");
        } else {
          awayTicksRef.current += 1;
          if (awayTicksRef.current >= 4) {
            setFocusState("away");
          }
        }

        const pct = Math.round(
          (focusedTicksRef.current / Math.max(1, totalTicksRef.current)) * 100
        );
        setFocusPercent(pct);
        onFocusScoreChange(pct);
      }, 650);
    } catch {
      setCameraError(
        "Camera permission was declined or no webcam was found. No problem — Robot Buddy will cheer you on anyway!"
      );
      setFocusState("error");
      setCameraOn(false);
    }
  }

  const statusBubble =
    robotReaction ||
    (focusState === "away"
      ? "Hey buddy! Come back to the screen — let's read the next card together! 👀"
      : focusState === "focused"
      ? CHEER_MESSAGES[messageIndex]
      : focusState === "loading"
      ? "Waking up my friendly focus eyes... 🤖"
      : "Hi friend! Turn on Camera Buddy anytime, or start exploring the lesson on the right!");

  return (
    <div className="kid-card p-5 border-2 border-cyan-200 bg-gradient-to-b from-white via-cyan-50/40 to-indigo-50/50 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-700 bg-cyan-100 px-2.5 py-1 rounded-full">
            Focus Monitor
          </span>
          <h2 className="font-display text-xl font-bold text-indigo-950 mt-1">
            Robot Buddy
          </h2>
        </div>

        <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-2xl">
          <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
          <span className="text-sm font-extrabold text-amber-900">
            {speakingStars}/3
          </span>
        </div>
      </div>

      {/* Animated SVG Robot Buddy */}
      <div
        className={`rounded-3xl p-4 border-2 transition-colors ${
          focusState === "away"
            ? "bg-amber-50 border-amber-300"
            : focusState === "focused"
            ? "bg-emerald-50/80 border-emerald-300"
            : "bg-indigo-50/70 border-indigo-200"
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`shrink-0 ${
              focusState === "away"
                ? "animate-wiggle-gentle"
                : "animate-bounce-soft"
            }`}
          >
            <svg
              width="86"
              height="86"
              viewBox="0 0 100 100"
              aria-label="Animated Robot Buddy"
            >
              {/* Antenna */}
              <line
                x1="50"
                y1="10"
                x2="50"
                y2="24"
                stroke="#4F46E5"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="9"
                r="6"
                fill={
                  focusState === "away"
                    ? "#F59E0B"
                    : focusState === "focused"
                    ? "#10B981"
                    : "#EC4899"
                }
              />
              {/* Ears */}
              <rect x="10" y="42" width="10" height="22" rx="5" fill="#6366F1" />
              <rect x="80" y="42" width="10" height="22" rx="5" fill="#6366F1" />
              {/* Head */}
              <rect
                x="18"
                y="24"
                width="64"
                height="56"
                rx="18"
                fill="#FFFFFF"
                stroke="#4F46E5"
                strokeWidth="4"
              />
              {/* Screen Visor */}
              <rect
                x="26"
                y="34"
                width="48"
                height="26"
                rx="10"
                fill="#1E1B4B"
              />
              {/* Eyes */}
              <circle
                cx="39"
                cy="47"
                r="5.5"
                fill={focusState === "away" ? "#FBBF24" : "#38BDF8"}
                className="robot-eye"
              />
              <circle
                cx="61"
                cy="47"
                r="5.5"
                fill={focusState === "away" ? "#FBBF24" : "#38BDF8"}
                className="robot-eye"
              />
              {/* Mouth */}
              {focusState === "away" ? (
                <circle cx="50" cy="69" r="4" fill="#F59E0B" />
              ) : (
                <path
                  d="M38 66 Q50 76 62 66"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-indigo-100 shadow-sm text-xs sm:text-sm font-bold text-indigo-950 leading-snug flex-1">
            {statusBubble}
          </div>
        </div>
      </div>

      {/* Webcam Preview Box */}
      <div className="relative rounded-2xl overflow-hidden bg-indigo-950 aspect-[16/10] border-2 border-indigo-200 flex items-center justify-center">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full h-full object-cover scale-x-[-1] ${
            cameraOn ? "block" : "hidden"
          }`}
        />

        {!cameraOn ? (
          <div className="p-5 text-center text-white/90 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-white/15 mx-auto flex items-center justify-center">
              <Camera className="w-6 h-6 text-cyan-300" />
            </div>
            <p className="text-xs font-bold leading-relaxed text-indigo-100">
              Enable your webcam so Robot Buddy can cheer when you stay focused!
            </p>
          </div>
        ) : (
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm ${
                focusState === "away"
                  ? "bg-amber-400 text-amber-950"
                  : "bg-emerald-500 text-white"
              }`}
            >
              {focusState === "away" ? "👀 Looking Away" : "✅ Focused"}
            </span>
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-black/60 text-white backdrop-blur-sm">
              Focus: {focusPercent}% ({detectorMode === "mediapipe" ? "AI" : "Cam"})
            </span>
          </div>
        )}
      </div>

      {cameraError ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-900">
          {cameraError}
        </div>
      ) : null}

      {/* On/Off Camera Toggle */}
      <div className="space-y-2">
        {!cameraOn ? (
          <button
            type="button"
            onClick={startCamera}
            disabled={focusState === "loading"}
            className="w-full btn-3d-indigo text-sm py-2.5"
          >
            <Camera className="w-4 h-4" />
            {focusState === "loading"
              ? "Starting Camera..."
              : "Enable Camera Focus Buddy"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="w-full btn-3d-white text-sm py-2.5 text-rose-700 border-rose-200"
          >
            <CameraOff className="w-4 h-4" />
            Turn Camera Off
          </button>
        )}

        <p className="text-[11px] font-bold text-indigo-900/65 flex items-start gap-1.5 leading-tight">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            100% private: Face detection runs inside your browser only. No video
            is ever saved or sent online.
          </span>
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-orange-50 to-pink-50 border border-pink-200 p-3 text-xs font-bold text-pink-900 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-pink-500 shrink-0" />
        <span>
          Tip: Tap <strong>Listen</strong> and <strong>Tap to Speak</strong> on
          the cards to earn stars!
        </span>
      </div>
    </div>
  );
}
