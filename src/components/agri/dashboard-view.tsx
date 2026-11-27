import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Camera,
  ImagePlus,
  Video,
  Mic,
  MicOff,
  Search,
  Sparkles,
  CloudSun,
  Droplets,
  CloudRain,
  Volume2,
  Square,
  ShieldAlert,
  CheckCircle2,
  Leaf,
  FlaskConical,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  X,
  Loader2,
  MapPin,
  Lock,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAgri } from "./app-context";
import { getUiCopy } from "@/lib/i18n";
import {
  getDistrictById,
  type DecisionReport,
  type FarmMessage,
  type ScanHistoryItem,
} from "@/lib/agri-shared";
import { fetchDistrictWeatherAndSoil, type WeatherSoilSnapshot } from "@/lib/weather";
import { getPesticideById, getPesticideImageUri } from "@/lib/pesticides-catalog";
import {
  compressCropImage,
  createVoiceRecognizer,
  speakAdviceText,
  stopSpeaking,
} from "./voice-helpers";
import { toast } from "sonner";

export function DashboardView() {
  const { language, profile, isProfileComplete, activeScan, addScanHistory } = useAgri();
  const navigate = useNavigate();
  const copy = getUiCopy(language);
  const district = getDistrictById(profile.districtId);

  const [query, setQuery] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [decision, setDecision] = useState<DecisionReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Live webcam state
  const [webcamOpen, setWebcamOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Weather & soil moisture state
  const [weather, setWeather] = useState<WeatherSoilSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const recognizerRef = useRef<ReturnType<typeof createVoiceRecognizer>>(null);

  // Sync activeScan selected from Left Sidebar history
  useEffect(() => {
    if (activeScan) {
      setQuery(activeScan.query);
      setPhotoDataUrl(activeScan.imageUrl ?? null);
      setDecision(activeScan.decision ?? null);
      setErrorMsg("");
      stopSpeaking();
      setSpeaking(false);
    } else {
      setQuery("");
      setPhotoDataUrl(null);
      setDecision(null);
      setErrorMsg("");
      stopSpeaking();
      setSpeaking(false);
    }
  }, [activeScan]);

  // Fetch Open-Meteo weather & soil moisture when district changes
  useEffect(() => {
    let active = true;
    setWeatherLoading(true);
    void fetchDistrictWeatherAndSoil(profile.districtId).then((snapshot) => {
      if (active) {
        setWeather(snapshot);
        setWeatherLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [profile.districtId]);

  // Cleanup webcam & speech on unmount
  useEffect(() => {
    return () => {
      recognizerRef.current?.stop();
      stopSpeaking();
      stopWebcamStream();
    };
  }, []);

  function stopWebcamStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamOpen(false);
  }

  function requireCompleteProfile(): boolean {
    if (isProfileComplete) return true;
    toast.info(copy.profileRequiredNotice);
    void navigate({ to: "/profile", search: { from: "scan" } });
    return false;
  }

  async function openLiveWebcam() {
    if (!requireCompleteProfile()) return;
    setErrorMsg("");
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setWebcamOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      toast.info("Live camera permission unavailable — opening photo capture.");
      cameraInputRef.current?.click();
    }
  }

  function captureFromWebcam() {
    const video = videoRef.current;
    if (!video) return;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setPhotoDataUrl(canvas.toDataURL("image/jpeg", 0.85));
    }
    stopWebcamStream();
  }

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setErrorMsg("");
    try {
      const compressed = await compressCropImage(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load photo.");
    }
  }

  function toggleVoiceInput() {
    if (listening) {
      recognizerRef.current?.stop();
      setListening(false);
      return;
    }
    setErrorMsg("");
    const rec = createVoiceRecognizer(language, {
      onTranscript: (transcript) => {
        setQuery((prev) => `${prev}${prev ? " " : ""}${transcript}`);
      },
      onError: (msg) => {
        setListening(false);
        setErrorMsg(msg);
      },
      onEnd: () => setListening(false),
    });
    if (!rec) {
      setErrorMsg("Voice input requires Chrome or Edge browser with microphone support.");
      return;
    }
    recognizerRef.current = rec;
    if (rec.start()) setListening(true);
  }

  async function runAnalysis(overrideQuery?: string) {
    const promptText = (overrideQuery ?? query).trim();
    if (!promptText && !photoDataUrl) {
      setErrorMsg("Please scan/upload a crop photo or ask a farming question first.");
      return;
    }
    setAnalyzing(true);
    setErrorMsg("");
    stopSpeaking();
    setSpeaking(false);

    const effectiveText =
      promptText ||
      `Analyze this crop photo for disease, pesticide recommendation, harvest timing, and next crop rotation for ${profile.currentCrop}.`;

    const parts: FarmMessage["parts"] = [{ type: "text", text: effectiveText }];
    if (photoDataUrl) {
      parts.push({
        type: "file",
        mediaType: "image/jpeg",
        url: photoDataUrl,
        filename: "crop-scan.jpg",
      });
    }

    const userMsg: FarmMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts,
    };

    const weatherSummary = weather
      ? `${weather.districtName}: ${weather.temperatureC}°C, ${weather.weatherLabel}, 7-day rain chance ${weather.rainProbabilityMax7d}%, soil moisture ${weather.soilMoisturePercent}% (${weather.soilMoistureStatus})`
      : `${district.name}, Andhra Pradesh / Telangana`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: crypto.randomUUID(),
          language,
          messages: [userMsg],
          mode: "decision",
          profile,
          weatherSummary,
        }),
      });
      const data = (await res.json()) as { decision?: DecisionReport; error?: string };
      if (!res.ok || !data.decision) {
        throw new Error(data.error ?? "Could not analyze crop right now.");
      }

      setDecision(data.decision);
      const historyEntry: ScanHistoryItem = {
        id: crypto.randomUUID(),
        title: promptText
          ? promptText.slice(0, 56)
          : `${data.decision.crop} — ${data.decision.diseaseName}`.slice(0, 56),
        createdAt: new Date().toISOString(),
        language,
        query: promptText || effectiveText,
        imageUrl: photoDataUrl ?? undefined,
        decision: data.decision,
      };
      addScanHistory(historyEntry);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not complete analysis.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleListenAdvice() {
    if (!decision) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const fullSpeech = [
      decision.summaryForSpeech,
      `${copy.nextBestActionsLabel}: ${decision.nextBestActions.join(". ")}`,
      `${copy.harvestSectionTitle}: ${decision.harvestTiming.recommendation}`,
      `${copy.rotationSectionTitle}: ${decision.cropRotation.recommendedNextCrop}. ${decision.cropRotation.nutrientRestoration}`,
    ].join(" ");

    speakAdviceText(fullSpeech, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: (msg) => toast.error(msg),
    });
  }

  const matchedPesticide = decision ? getPesticideById(decision.recommendedPesticideId) : null;

  return (
    <main className="max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-10 space-y-5">
      {/* 1. Top Hero Camera Box ("Scan Your Crop") */}
      <section
        aria-label={copy.scanTitle}
        className="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-700 text-white p-4 sm:p-6 shadow-md"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <Camera className="size-6 text-lime-300 shrink-0" />
              {copy.scanTitle}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">{copy.scanSubtitle}</p>
          </div>
          <Badge className="bg-white/15 text-white border-white/25 hover:bg-white/20 shrink-0 text-xs">
            <MapPin className="size-3.5 mr-1" />
            {district.name}
          </Badge>
        </div>

        {/* PhonePe / Navi style prominent scanner frame */}
        <div
          onClick={() => {
            if (!isProfileComplete) requireCompleteProfile();
          }}
          className={`rounded-2xl border-2 border-dashed border-lime-300/70 bg-black/15 p-4 sm:p-5 text-center ${
            !isProfileComplete ? "cursor-pointer" : ""
          }`}
        >
          {!isProfileComplete && (
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-300 text-emerald-950 px-3 py-1 text-xs font-extrabold shadow-xs">
              <Lock className="size-3.5" />
              {copy.completeProfileToScan}
            </div>
          )}
          {webcamOpen ? (
            <div className="space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-64 rounded-xl object-cover bg-black mx-auto"
              />
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  className="bg-lime-300 text-emerald-950 hover:bg-lime-200 font-bold h-12 px-6 rounded-xl"
                  onClick={captureFromWebcam}
                >
                  <Camera className="size-5 mr-2" />
                  {copy.captureNow}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="secondary"
                  className="h-12 px-5 rounded-xl"
                  onClick={stopWebcamStream}
                >
                  <X className="size-5 mr-1.5" />
                  {copy.cancelCamera}
                </Button>
              </div>
            </div>
          ) : photoDataUrl ? (
            <div className="space-y-3">
              <div className="relative inline-block">
                <img
                  src={photoDataUrl}
                  alt="Scanned crop preview"
                  className="max-h-60 rounded-xl object-contain mx-auto border-2 border-white/40 shadow-sm bg-black/20"
                />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => setPhotoDataUrl(null)}
                  className="absolute -top-2 -right-2 size-8 rounded-full bg-white text-emerald-900 grid place-items-center shadow cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button
                  type="button"
                  size="lg"
                  disabled={analyzing}
                  onClick={() => void runAnalysis()}
                  className="bg-lime-300 text-emerald-950 hover:bg-lime-200 font-bold h-12 px-6 rounded-xl text-base"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="size-5 mr-2 animate-spin" />
                      {copy.analyzing}
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-5 mr-2" />
                      {copy.analyzeCrop}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!requireCompleteProfile()) return;
                    galleryInputRef.current?.click();
                  }}
                  className="h-12 px-4 rounded-xl bg-white/10 text-white border-white/30 hover:bg-white/20"
                  variant="outline"
                >
                  {copy.retakePhoto}
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-2 space-y-4">
              <div className="mx-auto size-16 rounded-2xl bg-white/15 border border-white/25 grid place-items-center">
                <Camera className="size-9 text-lime-200" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Button
                  type="button"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!requireCompleteProfile()) return;
                    cameraInputRef.current?.click();
                  }}
                  className="h-13 rounded-xl bg-white text-emerald-900 hover:bg-lime-100 font-bold text-sm sm:text-base shadow-sm"
                >
                  <Camera className="size-5 mr-2 shrink-0" />
                  {copy.takePhoto}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    void openLiveWebcam();
                  }}
                  className="h-13 rounded-xl bg-lime-300 text-emerald-950 hover:bg-lime-200 font-bold text-sm sm:text-base shadow-sm"
                >
                  <Video className="size-5 mr-2 shrink-0" />
                  {copy.liveCamera}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!requireCompleteProfile()) return;
                    galleryInputRef.current?.click();
                  }}
                  className="h-13 rounded-xl bg-white/10 text-white border-white/35 hover:bg-white/20 font-semibold text-sm sm:text-base"
                >
                  <ImagePlus className="size-5 mr-2 shrink-0" />
                  {copy.uploadGallery}
                </Button>
              </div>
            </div>
          )}
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label={copy.takePhoto}
          onChange={(e) => {
            void handleFileSelect(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label={copy.uploadGallery}
          onChange={(e) => {
            void handleFileSelect(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </section>

      {/* 2. Unified Search + Voice AI Bar (Directly Below Camera) */}
      <section aria-label="Search and Voice AI" className="space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAnalysis();
          }}
          className="relative flex items-center rounded-2xl border-2 border-primary/35 bg-card shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 p-1.5"
        >
          <Search className="size-5 text-muted-foreground ml-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={listening ? copy.listening : copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="flex-1 min-w-0 bg-transparent px-3 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <Button
            type="button"
            size="icon"
            variant={listening ? "destructive" : "secondary"}
            onClick={toggleVoiceInput}
            aria-label={listening ? copy.stopListening : copy.tapMicToSpeak}
            title={copy.tapMicToSpeak}
            className={`h-11 w-11 rounded-xl shrink-0 mr-1.5 ${
              listening ? "animate-pulse" : "text-primary"
            }`}
          >
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </Button>
          <Button
            type="submit"
            disabled={analyzing}
            className="h-11 px-4 sm:px-5 rounded-xl font-bold text-sm sm:text-base shrink-0"
          >
            {analyzing ? <Loader2 className="size-4 animate-spin" /> : copy.askBtn}
          </Button>
        </form>

        {/* Quick farmer prompt chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">
            {copy.quickPromptsTitle}:
          </span>
          {copy.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setQuery(prompt);
                void runAnalysis(prompt);
              }}
              className="text-xs sm:text-sm bg-card border border-border hover:border-primary/50 hover:bg-secondary/60 text-foreground rounded-full px-3.5 py-1.5 transition-colors cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 text-destructive px-4 py-3 text-sm font-medium"
          >
            {errorMsg}
          </div>
        )}
      </section>

      {/* 3. Live Weather & Estimated Soil Moisture Strip */}
      <section
        aria-label="Weather and soil moisture"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-12 rounded-2xl bg-amber-100 text-amber-700 grid place-items-center shrink-0">
                {weather?.rainAlert ? (
                  <CloudRain className="size-6" />
                ) : (
                  <CloudSun className="size-6" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {copy.weatherCardTitle} · {weather?.districtName ?? district.name}
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-foreground">
                  {weatherLoading ? "..." : `${weather?.temperatureC ?? 30}°C`}
                  <span className="text-xs font-medium text-muted-foreground ml-2">
                    {weather?.weatherLabel ?? ""}
                  </span>
                </p>
                <p
                  className={`text-xs font-semibold mt-0.5 ${
                    weather?.rainAlert ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {weather?.rainAlert ? copy.rainAlertHigh : copy.rainAlertLow} (
                  {weather?.rainProbabilityMax7d ?? 25}%)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-12 rounded-2xl bg-sky-100 text-sky-700 grid place-items-center shrink-0">
                <Droplets className="size-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {copy.soilCardTitle} · {profile.soilType}
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-foreground">
                  {weatherLoading ? "..." : `${weather?.soilMoisturePercent ?? 27}%`}
                  <span className="text-xs font-medium text-muted-foreground ml-2">(0–7 cm)</span>
                </p>
                <p className="text-xs font-semibold text-sky-800 mt-0.5">
                  {weather?.soilMoistureStatus === "dry"
                    ? copy.soilDry
                    : weather?.soilMoistureStatus === "wet"
                      ? copy.soilWet
                      : copy.soilOptimal}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 4. AI Response & Decision Panel */}
      {analyzing && (
        <Card className="border-primary/30 bg-secondary/40">
          <CardContent className="p-6 flex items-center justify-center gap-3 text-primary font-semibold text-base">
            <Loader2 className="size-6 animate-spin" />
            {copy.analyzing}
          </CardContent>
        </Card>
      )}

      {decision && !analyzing && (
        <section aria-label="AI Decision Panel" className="space-y-4">
          {/* Prominent Listen to Advice Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-900 text-white p-4 shadow-sm">
            <div className="space-y-0.5">
              <p className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="size-4 text-lime-300" />
                {decision.crop} — {decision.diseaseName}
              </p>
              {decision.isDemoFallback && (
                <p className="text-[11px] text-emerald-200">{copy.demoNotice}</p>
              )}
            </div>
            <Button
              type="button"
              size="lg"
              onClick={handleListenAdvice}
              className="h-12 px-5 rounded-xl bg-lime-300 text-emerald-950 hover:bg-lime-200 font-bold text-base shrink-0"
            >
              {speaking ? (
                <>
                  <Square className="size-5 mr-2" />
                  {copy.stopListening}
                </>
              ) : (
                <>
                  <Volume2 className="size-5 mr-2" />
                  {copy.listenAdvice}
                </>
              )}
            </Button>
          </div>

          {/* Card A: Disease & Next Best Action */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-foreground">
                  <ShieldAlert className="size-5 text-amber-600 shrink-0" />
                  {copy.diseaseSectionTitle}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-bold text-xs px-2.5 py-1">
                    {copy.confidenceLabel}: {decision.confidence}%
                  </Badge>
                  <Badge
                    className={`font-bold text-xs px-2.5 py-1 ${
                      decision.severity === "High"
                        ? "bg-red-100 text-red-800"
                        : decision.severity === "Moderate"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {decision.severity}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-muted/60 p-3.5 space-y-2">
                  <h3 className="text-sm font-bold text-foreground">{copy.symptomsLabel}</h3>
                  <ul className="space-y-1.5 text-sm text-foreground/90">
                    {decision.symptoms.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="size-1.5 rounded-full bg-amber-600 mt-2 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-secondary/60 p-3.5 space-y-2">
                  <h3 className="text-sm font-bold text-primary">{copy.nextBestActionsLabel}</h3>
                  <ol className="space-y-1.5 text-sm text-foreground">
                    {decision.nextBestActions.map((step, idx) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="size-5 rounded-full bg-primary text-primary-foreground text-xs font-bold grid place-items-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                    <Leaf className="size-4" />
                    {copy.organicLabel}
                  </h4>
                  {decision.organicTreatment.map((item) => (
                    <p key={item} className="text-sm text-emerald-950 leading-relaxed">
                      • {item}
                    </p>
                  ))}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900 flex items-center gap-1.5">
                    <FlaskConical className="size-4" />
                    {copy.chemicalLabel}
                  </h4>
                  {decision.chemicalTreatment.map((item) => (
                    <p key={item} className="text-sm text-amber-950 leading-relaxed">
                      • {item}
                    </p>
                  ))}
                </div>

                <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-primary" />
                    {copy.preventiveLabel}
                  </h4>
                  {decision.preventiveMeasures.map((item) => (
                    <p key={item} className="text-sm text-foreground/90 leading-relaxed">
                      • {item}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card B: Recommended Pesticide Quick-Card */}
          {matchedPesticide && (
            <Card className="border-primary/35 bg-gradient-to-r from-secondary/60 to-card shadow-xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-primary">
                  <FlaskConical className="size-5" />
                  {copy.recommendedPesticideTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={getPesticideImageUri(matchedPesticide)}
                    alt={matchedPesticide.name}
                    className="size-20 rounded-xl border border-border bg-white object-contain shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-foreground">
                        {matchedPesticide.name}
                      </h3>
                      <Badge
                        variant="outline"
                        className={
                          matchedPesticide.type === "Bio/Organic"
                            ? "border-emerald-500 text-emerald-800 bg-emerald-50"
                            : "border-amber-500 text-amber-800 bg-amber-50"
                        }
                      >
                        {matchedPesticide.type === "Bio/Organic"
                          ? copy.bioBadge
                          : copy.chemicalBadge}
                      </Badge>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {matchedPesticide.dosage} · {matchedPesticide.packSize}
                    </p>
                    <p className="text-base font-extrabold text-primary">
                      ₹{matchedPesticide.priceInr}
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  size="lg"
                  className="h-12 px-5 rounded-xl font-bold w-full sm:w-auto"
                >
                  <Link to="/pesticides" search={{ product: matchedPesticide.id, q: "" }}>
                    {copy.viewAndBuy}
                    <ArrowRight className="size-4 ml-1.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Card C: Harvest Timing & Price Forecast */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                <TrendingUp className="size-5 text-primary" />
                {copy.harvestSectionTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm sm:text-base text-foreground font-medium leading-relaxed">
                {decision.harvestTiming.recommendation}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-muted/50 p-3.5">
                  <p className="text-xs font-bold uppercase text-muted-foreground">
                    {copy.sellAtMaturity}
                  </p>
                  <p className="text-lg font-extrabold text-foreground mt-1">
                    {decision.harvestTiming.sellNowPriceRange}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5">
                  <p className="text-xs font-bold uppercase text-emerald-800">
                    {copy.wait1To3Months}
                  </p>
                  <p className="text-lg font-extrabold text-emerald-900 mt-1">
                    {decision.harvestTiming.wait1To3MonthsPriceRange}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 font-medium flex items-start gap-2">
                <CloudRain className="size-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>{copy.weatherRiskLabel}:</strong>{" "}
                  {decision.harvestTiming.weatherRiskWarning}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground mb-2">
                  {copy.priceTrendLabel}
                </p>
                <div className="h-52 w-full rounded-xl border border-border bg-background p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={decision.harvestTiming.priceTrend}
                      margin={{ top: 10, right: 14, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="jayKisanPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#15803d" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#15803d" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        width={54}
                        domain={["dataMin - 150", "dataMax + 150"]}
                      />
                      <Tooltip
                        formatter={(value: number) => [`₹${value} / quintal`, "Projected Price"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="pricePerQuintal"
                        stroke="#15803d"
                        strokeWidth={2.5}
                        fill="url(#jayKisanPrice)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card D: Next-Season Crop Rotation */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                <RefreshCw className="size-5 text-primary" />
                {copy.rotationSectionTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl bg-secondary p-4">
                <p className="text-xs font-bold uppercase text-primary">
                  {copy.recommendedNextCrop}
                </p>
                <p className="text-xl font-extrabold text-foreground mt-0.5">
                  {decision.cropRotation.recommendedNextCrop}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs font-bold text-muted-foreground mb-1">
                    {copy.nutrientLabel}
                  </p>
                  <p className="text-foreground leading-relaxed">
                    {decision.cropRotation.nutrientRestoration}
                  </p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs font-bold text-muted-foreground mb-1">
                    {copy.moistureLabel}
                  </p>
                  <p className="text-foreground leading-relaxed">
                    {decision.cropRotation.moistureBenefit}
                  </p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs font-bold text-muted-foreground mb-1">
                    {copy.sowingWindowLabel}
                  </p>
                  <p className="text-foreground leading-relaxed">
                    {decision.cropRotation.sowingWindow}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </main>
  );
}
