'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useDograhCall, type TranscriptEntry } from '../lib/useDograhCall';
import {
  AlertTriangle,
  ArrowLeft,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  Building2,
  ArrowRight,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface VoiceAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity?: string;
}

const LEFT_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    tagline: 'A DIFFERENT WAY TO FIND A HOME',
    headline: 'No forms. No endless scrolling. Just a conversation about how you want to live.',
  },
  {
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    tagline: 'CURATED RERA-VERIFIED MARKETPLACE',
    headline: 'AI-matched sky penthouses & gated villas with 100% verified legal title clearance.',
  },
  {
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    tagline: 'REAL-TIME ML VALUATION ENGINE',
    headline: 'Instant sub-registrar land rates, 10-yr price CAGR heatmaps & yield analysis.',
  },
  {
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    tagline: 'EXECUTIVE CONCIERGE DESK',
    headline: 'Zero brokerage, builder-direct unit allocation & priority viewing slot reservation.',
  },
];

/** Auto-scrolling chat feed for the live Dograh conversation. */
const TranscriptFeed: React.FC<{
  entries: TranscriptEntry[];
  isBotSpeaking?: boolean;
  live?: boolean;
  className?: string;
}> = ({ entries, isBotSpeaking = false, live = false, className = '' }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [entries, isBotSpeaking]);

  const lastIsAi = entries[entries.length - 1]?.role === 'ai';

  return (
    <div
      ref={scrollRef}
      className={`p-4 rounded-2xl bg-[#0f0f0f] border border-[#262626] overflow-y-auto space-y-3 text-xs font-sans scroll-smooth ${className}`}
      aria-live="polite"
      aria-label="Conversation transcript"
    >
      {entries.length === 0 && (
        <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
          {live && <span className="w-1.5 h-1.5 rounded-full bg-[#d4d4d4] animate-pulse" />}
          <span>{live ? 'Ava is joining — say hello when you\'re ready…' : 'No conversation was captured.'}</span>
        </div>
      )}

      {entries.map((msg) => (
        <div
          key={msg.id}
          className={`flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-1 duration-200 ${
            msg.role === 'user' ? 'items-end' : 'items-start'
          }`}
        >
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-500 px-1">
            {msg.role === 'user' ? 'You' : 'Ava'}
          </span>
          <div
            className={`p-3 rounded-2xl max-w-[85%] transition-opacity ${
              msg.role === 'user'
                ? `bg-[#d4d4d4] text-[#0a0a0a] font-semibold rounded-tr-none ${msg.final ? '' : 'opacity-70 italic'}`
                : 'bg-[#0c0c0c] text-slate-200 border border-[#262626] rounded-tl-none'
            }`}
          >
            <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
          </div>
        </div>
      ))}

      {/* Typing dots while Ava is speaking but no words have streamed yet */}
      {live && isBotSpeaking && !lastIsAi && (
        <div className="flex items-start">
          <div className="px-3 py-2.5 rounded-2xl rounded-tl-none bg-[#0c0c0c] border border-[#262626] flex gap-1">
            {[0, 150, 300].map((d) => (
              <span
                key={d}
                className="w-1.5 h-1.5 rounded-full bg-[#d4d4d4] animate-bounce"
                style={{ animationDelay: `${d}ms` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const VoiceAdvisorModal: React.FC<VoiceAdvisorModalProps> = ({
  isOpen,
  onClose,
  selectedCity = 'HYDERABAD',
}) => {
  const [callStage, setCallStage] = useState<'welcome' | 'calling' | 'on_call' | 'after_call'>('welcome');
  const [callDuration, setCallDuration] = useState(0);
  const [waveHeights, setWaveHeights] = useState<number[]>([30, 60, 45, 80, 55, 90, 40, 70, 35, 65, 50, 75]);

  // Live Dograh voice agent connection (self-hosted Docker, workflow configured via env)
  const contextVariables = useMemo(() => ({ city: selectedCity }), [selectedCity]);
  const dograh = useDograhCall({ contextVariables });
  const isMuted = dograh.isMuted;
  
  // Left Panel Slider State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSliderHovered, setIsSliderHovered] = useState(false);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dograh.stop();
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, dograh.stop]);

  // Auto-play Left Panel Slider every 4.5 seconds
  useEffect(() => {
    if (!isOpen || isSliderHovered) return;
    const sliderTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % LEFT_SLIDES.length);
    }, 4500);
    return () => clearInterval(sliderTimer);
  }, [isOpen, isSliderHovered]);

  // Call duration counter & audio wave animation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    let waveTimer: NodeJS.Timeout;

    if (callStage === 'on_call') {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);

      // Drive the waveform from real mic + agent audio levels
      waveTimer = setInterval(() => {
        const levels = dograh.getLevels(12);
        setWaveHeights(levels.map((l) => Math.max(8, Math.round(l * 100))));
      }, 90);
    }

    return () => {
      clearInterval(timer);
      clearInterval(waveTimer);
    };
  }, [callStage, dograh.getLevels]);

  // Sync UI stage with the real Dograh connection status
  useEffect(() => {
    switch (dograh.status) {
      case 'connecting':
      case 'failed':
        setCallStage('calling');
        break;
      case 'connected':
        setCallDuration(0);
        setCallStage('on_call');
        break;
      case 'ended':
        setCallStage('after_call');
        break;
    }
  }, [dograh.status]);

  // Hang up if the modal is closed mid-call
  useEffect(() => {
    if (!isOpen) dograh.stop();
  }, [isOpen, dograh.stop]);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const startCall = () => {
    setCallStage('calling');
    dograh.start();
  };

  const endCall = () => {
    dograh.stop();
  };

  const resetCall = () => {
    dograh.reset();
    setCallStage('welcome');
    setCallDuration(0);
  };

  const handleClose = () => {
    dograh.stop();
    onClose();
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % LEFT_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + LEFT_SLIDES.length) % LEFT_SLIDES.length);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#080808]/95 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-4 lg:p-6 text-white font-sans animate-in fade-in zoom-in-95 duration-200">
      {/* Main Luxury Modal Container (Matches EstateFlow Site Palette) */}
      <div className="max-w-6xl w-full h-[92vh] max-h-[820px] bg-[#141414] rounded-none sm:rounded-[28px] overflow-hidden border border-[#262626] shadow-2xl flex flex-col lg:flex-row relative">
        
        {/* CLOSE BUTTON (TOP RIGHT) */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-50 text-slate-300 hover:text-white bg-[#0c0c0c]/90 hover:bg-[#262626] p-2.5 rounded-full border border-[#262626] transition-colors shadow-lg"
          aria-label="Close Voice Advisor"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT PANEL: ARCHITECTURAL SLIDER CAROUSEL & CALL STAGE TABS */}
        <div
          className="lg:w-[48%] relative bg-[#0a0a0a] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-hidden border-b lg:border-b-0 lg:border-r border-[#262626] group"
          onMouseEnter={() => setIsSliderHovered(true)}
          onMouseLeave={() => setIsSliderHovered(false)}
        >
          {/* SLIDER BACKGROUND IMAGES WITH SMOOTH CROSSFADE */}
          {LEFT_SLIDES.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out filter contrast-110 brightness-90 ${
                index === currentSlide ? 'opacity-70 scale-105 transition-transform duration-[4500ms]' : 'opacity-0 scale-100'
              }`}
              style={{ backgroundImage: `url('${slide.image}')` }}
            />
          ))}

          {/* High-Contrast Gradient Backdrop Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/60 to-[#0a0a0a]/40 z-0" />

          {/* TOP HEADER: BACK BUTTON, STAGE PILL & LOCATION BADGE */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            {/* Round Back Button */}
            <button
              onClick={handleClose}
              className="flex items-center gap-2 text-slate-200 hover:text-white text-[11px] font-mono tracking-widest uppercase transition-all group/btn"
            >
              <div className="w-9 h-9 rounded-full border border-white/30 bg-black/40 group-hover/btn:bg-white/20 flex items-center justify-center transition-colors shadow-sm">
                <ArrowLeft className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:inline font-bold">BACK</span>
            </button>

            {/* STAGE SELECTOR TABS PILL CONTAINER */}
            <div className="bg-[#0c0c0c]/95 backdrop-blur-md px-2 py-1 rounded-full border border-[#262626] flex items-center gap-1.5 text-[11px] font-sans shadow-xl">
              <button
                onClick={() => setCallStage('welcome')}
                className={`px-3.5 py-1 rounded-full font-bold transition-all ${
                  callStage === 'welcome'
                    ? 'bg-[#d4d4d4] text-[#0a0a0a] shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Welcome
              </button>
              <button
                onClick={() => setCallStage('calling')}
                className={`px-3 py-1 rounded-full font-semibold transition-all ${
                  callStage === 'calling'
                    ? 'bg-[#d4d4d4] text-[#0a0a0a] font-bold shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Calling
              </button>
              <button
                onClick={() => setCallStage('on_call')}
                className={`px-3 py-1 rounded-full font-semibold transition-all ${
                  callStage === 'on_call'
                    ? 'bg-[#d4d4d4] text-[#0a0a0a] font-bold shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                On call
              </button>
              <button
                onClick={() => setCallStage('after_call')}
                className={`px-3 py-1 rounded-full font-semibold transition-all ${
                  callStage === 'after_call'
                    ? 'bg-[#d4d4d4] text-[#0a0a0a] font-bold shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                After call
              </button>

              {/* Theme color indicators */}
              <div className="flex items-center gap-1 pl-1.5 border-l border-[#262626] pr-1">
                <div className="w-3.5 h-3.5 rounded-sm border-2 border-[#d4d4d4] bg-transparent" />
                <div className="w-3.5 h-3.5 rounded-sm bg-[#d4d4d4]" />
              </div>
            </div>

            {/* LOCATION BADGE */}
            <span className="text-[11px] font-mono tracking-[0.25em] text-[#d4d4d4] uppercase font-bold hidden xl:inline">
              {selectedCity.toUpperCase()}
            </span>
          </div>

          {/* MANUAL SLIDE NAVIGATION ARROWS (VISIBLE ON HOVER) */}
          <div className="absolute inset-y-0 left-3 right-3 z-10 flex items-center justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={prevSlide}
              className="w-10 h-10 rounded-full bg-[#0a0a0a]/80 hover:bg-[#161616] border border-[#262626] text-white flex items-center justify-center backdrop-blur-md pointer-events-auto transition-transform hover:scale-110 shadow-lg"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5 text-[#d4d4d4]" />
            </button>
            <button
              onClick={nextSlide}
              className="w-10 h-10 rounded-full bg-[#0a0a0a]/80 hover:bg-[#161616] border border-[#262626] text-white flex items-center justify-center backdrop-blur-md pointer-events-auto transition-transform hover:scale-110 shadow-lg"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5 text-[#d4d4d4]" />
            </button>
          </div>

          {/* BOTTOM LEFT SLIDING SERIF TYPOGRAPHY & STEPPER */}
          <div className="relative z-10 space-y-4 pt-16 lg:pt-0">
            {/* Tagline & Headline transition */}
            <div key={currentSlide} className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-2">
              <span className="text-[10px] tracking-[0.3em] font-mono text-[#d4d4d4] uppercase font-bold block">
                {LEFT_SLIDES[currentSlide].tagline}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-white font-normal leading-[1.25] tracking-tight drop-shadow-md min-h-[90px]">
                {LEFT_SLIDES[currentSlide].headline}
              </h2>
            </div>
            
            {/* Interactive Stepper Dash Indicators (Clickable) */}
            <div className="flex items-center gap-2 pt-2">
              {LEFT_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentSlide
                      ? 'w-10 bg-[#d4d4d4] shadow-md shadow-[#d4d4d4]/40'
                      : 'w-6 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: DARK VOICE ADVISOR COCKPIT (#141414) */}
        <div className="lg:w-[52%] bg-[#141414] p-6 sm:p-8 lg:p-10 flex flex-col justify-between overflow-y-auto">
          {/* TOP HEADER: VOICE ADVISOR & AVAILABLE NOW BADGE (WITH RIGHT PADDING FOR CLOSE BUTTON) */}
          <div className="flex items-center justify-between pb-6 pr-12">
            <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-slate-400 font-bold">
              VOICE ADVISOR
            </span>
            {dograh.isConfigured ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-950/60 border border-neutral-800/50 text-neutral-400 text-[10px] font-mono tracking-widest uppercase font-extrabold shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-pulse" />
                <span>AVAILABLE NOW</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-950/60 border border-neutral-800/50 text-neutral-400 text-[10px] font-mono tracking-widest uppercase font-extrabold shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                <span>NOT CONFIGURED</span>
              </div>
            )}
          </div>

          {/* DYNAMIC CONTENT BASED ON CALL STAGE */}
          <div className="my-auto space-y-6 sm:space-y-8 py-4">
            {/* PROFILE AVATAR CARD (ARCH WINDOW SHAPE & AI ADVISOR TAG) */}
            <div className="flex items-center gap-6">
              {/* Arch Window Portrait Frame with Explicit Inline Border Radius */}
              <div className="relative shrink-0">
                <div
                  style={{ borderRadius: '64px 64px 0px 0px' }}
                  className="w-32 h-40 sm:w-36 sm:h-44 overflow-hidden border-2 border-[#d4d4d4]/80 bg-[#0d0d0d] shadow-2xl relative"
                >
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
                    alt="Ava AI Advisor"
                    className="w-full h-full object-cover object-top filter contrast-105 brightness-95"
                  />
                  {/* Subtle golden wave accent inside arch */}
                  <svg className="absolute bottom-8 left-0 right-0 w-full text-[#d4d4d4]/70 stroke-current" fill="none" viewBox="0 0 100 20" strokeWidth="1.5">
                    <path d="M0 10 Q 25 20, 50 10 T 100 10" />
                  </svg>
                  {/* Overlay vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-transparent to-transparent" />
                </div>
                {/* Gold Tag Badge at Bottom of Arch */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#d4d4d4] text-[#0a0a0a] text-[9px] font-black tracking-[0.2em] uppercase px-3.5 py-1 rounded-none shadow-md whitespace-nowrap">
                  AI ADVISOR
                </div>
              </div>

              {/* Profile Name & Subtitle Details */}
              <div className="space-y-1">
                <h3 className="font-serif text-4xl sm:text-5xl text-slate-100 italic font-normal tracking-wide">
                  Ava
                </h3>
                <p className="text-xs text-slate-400 font-sans">Your personal home advisor</p>
                <p className="text-xs text-slate-300 font-sans mt-3">
                  {callStage === 'welcome' && <span>Ready when you are</span>}
                  {callStage === 'calling' && dograh.status !== 'failed' && <span className="text-[#d4d4d4] font-mono animate-pulse">Connecting...</span>}
                  {callStage === 'calling' && dograh.status === 'failed' && <span className="text-rose-400 font-mono">Connection failed</span>}
                  {callStage === 'on_call' && <span className="text-neutral-400 font-mono font-bold">● Active Call ({formatTime(callDuration)})</span>}
                  {callStage === 'after_call' && <span className="text-[#d4d4d4] font-mono">Call Summary Ready</span>}
                </p>
              </div>
            </div>

            {/* STAGE 1: WELCOME INTRO (MATCHES REFERENCE SCREENSHOT) */}
            {callStage === 'welcome' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-slate-100 font-normal leading-[1.12] tracking-tight max-w-xl">
                  Tell me about the home you{' '}
                  <span className="italic text-[#d4d4d4] font-serif">have in mind.</span>
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm font-sans leading-relaxed max-w-md">
                  Speak naturally, the way you would with a friend. I&apos;ll listen, ask the right questions, and find homes that suit you.
                </p>

                {/* Golden rectangular CTA button with right arrow */}
                <button
                  type="button"
                  onClick={startCall}
                  className="w-full bg-[#d4d4d4] hover:bg-[#e5e5e5] text-[#0a0a0a] font-sans font-extrabold text-xs sm:text-sm tracking-[0.15em] uppercase py-4 px-7 rounded-none transition-all flex items-center justify-between shadow-xl shadow-[#d4d4d4]/10 hover:scale-[1.005] active:scale-[0.995] cursor-pointer"
                >
                  <span>START THE CONVERSATION</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            )}

            {/* STAGE 2: CALLING / RINGING */}
            {callStage === 'calling' && dograh.status === 'failed' && (
              <div className="space-y-5 py-4 animate-in fade-in duration-300">
                <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-rose-300">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Couldn&apos;t reach Ava</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{dograh.error}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={resetCall}
                    className="flex-1 py-3.5 rounded-xl bg-[#0c0c0c] hover:bg-[#262626] text-slate-200 border border-[#262626] text-xs font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={startCall}
                    className="flex-1 py-3.5 rounded-xl bg-[#d4d4d4] hover:bg-[#e5e5e5] text-[#0a0a0a] font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Try Again</span>
                  </button>
                </div>
              </div>
            )}

            {callStage === 'calling' && dograh.status !== 'failed' && (
              <div className="space-y-6 text-center py-6 animate-in fade-in duration-300">
                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#d4d4d4]/20 animate-ping" />
                  <div className="absolute inset-2 rounded-full bg-[#d4d4d4]/40 animate-pulse" />
                  <div className="relative w-16 h-16 rounded-full bg-[#d4d4d4] flex items-center justify-center text-[#0a0a0a] shadow-2xl">
                    <Phone className="w-8 h-8 animate-bounce" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-serif text-2xl text-slate-100 italic">Calling Ava...</h2>
                  <p className="text-xs text-slate-400 font-mono">Securing encrypted audio stream to EstateFlow AI Desk ({selectedCity})</p>
                </div>

                <button
                  type="button"
                  onClick={resetCall}
                  className="px-6 py-2.5 rounded-full bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-bold hover:bg-rose-900 transition-colors"
                >
                  Cancel Call
                </button>
              </div>
            )}

            {/* STAGE 3: ON CALL INTERACTIVE VOICE STREAM */}
            {callStage === 'on_call' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Audio Frequency Waveform Visualizer */}
                <div className="p-4 rounded-2xl bg-[#0f0f0f] border border-[#262626] space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5 text-neutral-400 font-mono text-[11px]">
                      <Volume2 className="w-4 h-4 animate-pulse" /> Audio Stream Live
                    </span>
                    <span className="font-mono text-[#d4d4d4] font-bold">{formatTime(callDuration)}</span>
                  </div>

                  {/* Animated Wave Bars */}
                  <div className="flex items-center justify-center gap-1.5 h-16 pt-2">
                    {waveHeights.map((h, i) => (
                      <div
                        key={i}
                        className="w-1.5 bg-gradient-to-t from-[#d4d4d4] to-[#f5f5f5] rounded-full transition-all duration-150 ease-in-out"
                        style={{ height: `${isMuted ? 6 : h}%` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Live conversation transcript */}
                <TranscriptFeed
                  entries={dograh.transcript}
                  isBotSpeaking={dograh.isBotSpeaking}
                  live={dograh.status === 'connected'}
                  className="h-56"
                />
                <p className="text-slate-500 font-mono text-[10px] tracking-wider uppercase -mt-3 px-1 flex items-center gap-1.5">
                  {dograh.isBotSpeaking ? (
                    <><span className="w-1.5 h-1.5 rounded-full bg-[#d4d4d4] animate-pulse" /> Ava is speaking</>
                  ) : isMuted ? (
                    'Your mic is muted'
                  ) : (
                    <><span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-pulse" /> Listening · Secure WebRTC audio</>
                  )}
                </p>

                {/* Call Control Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={dograh.toggleMute}
                    className={`flex-1 py-3.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                      isMuted
                        ? 'bg-neutral-950/80 border-neutral-700 text-neutral-300'
                        : 'bg-[#0c0c0c] border-[#262626] text-slate-200 hover:bg-[#262626]'
                    }`}
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-neutral-400" />}
                    <span>{isMuted ? 'Muted' : 'Mute Mic'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={endCall}
                    className="flex-1 py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-rose-950/50 transition-all"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>End Call</span>
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 4: AFTER CALL SUMMARY & PROPERTY RECOMMENDATIONS */}
            {callStage === 'after_call' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="p-4 rounded-2xl bg-neutral-950/40 border border-neutral-800/50 text-neutral-300 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-neutral-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Call Complete — AI Curation Ready</span>
                  </div>
                  {dograh.summary && (
                    <p className="text-neutral-400/80 font-mono text-[11px]">
                      Duration {formatTime(dograh.summary.durationSeconds)}
                      {dograh.summary.workflowRunId ? ` · Run #${dograh.summary.workflowRunId}` : ''}
                    </p>
                  )}
                  <p className="text-slate-300 leading-relaxed">
                    Based on your 3 BHK luxury penthouses preference in {selectedCity}, Ava matched 3 verified properties matching your budget and sunset view requirements.
                  </p>
                </div>

                {/* Full conversation transcript */}
                {dograh.transcript.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                      Your Conversation with Ava
                    </span>
                    <TranscriptFeed entries={dograh.transcript} className="max-h-48" />
                  </div>
                )}

                {/* Matched Properties Chips */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                    Curated Property Matches ({selectedCity}):
                  </span>
                  <div className="p-3 rounded-xl bg-[#0f0f0f] border border-[#262626] text-xs font-bold text-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#d4d4d4]" />
                      <span>Sky Residence Penthouse 401</span>
                    </div>
                    <span className="text-[#d4d4d4] font-black">₹3.45 Cr</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0f0f0f] border border-[#262626] text-xs font-bold text-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#d4d4d4]" />
                      <span>The Horizon Neopolis Suite</span>
                    </div>
                    <span className="text-[#d4d4d4] font-black">₹2.95 Cr</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={resetCall}
                    className="flex-1 py-3.5 rounded-xl bg-[#0c0c0c] hover:bg-[#262626] text-slate-200 border border-[#262626] text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4 text-[#d4d4d4]" />
                    <span>Restart Call</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 py-3.5 rounded-xl bg-[#d4d4d4] hover:bg-[#e5e5e5] text-[#0a0a0a] font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <span>View Matches</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER NOTE (MATCHES REFERENCE DESIGN) */}
          <div className="pt-4 border-t border-[#262626] text-center lg:text-left text-slate-400 text-[11px] font-sans tracking-wide">
            Free · No sign-up · About three minutes
          </div>
        </div>
      </div>
    </div>
  );
};
