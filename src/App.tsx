/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from "react";
import { 
  Cpu, Terminal, Layers, ShieldCheck, Mail, Linkedin, Github, 
  ArrowUpRight, Copy, Check, MessageSquareCode, Settings, Clock, Sparkles, Volume2, VolumeX, Speaker,
  Monitor, Smartphone
} from "lucide-react";
import { PERSONAL_INFO, SKILLS, CERTIFICATIONS } from "./data";
import { Skill } from "./types";
import { ThreeDMCU, ThreeDSkillsGalaxy } from "./components/ThreeDSpace";
import { TechRadar } from "./components/TechRadar";
import { ProjectSimulator } from "./components/ProjectSimulator";
import { InteractiveTerminal } from "./components/InteractiveTerminal";
import { ExperienceTimeline } from "./components/ExperienceTimeline";
import { HolographicContact } from "./components/HolographicContact";
import { SystemBattery } from "./components/SystemBattery";
import { Chatbot } from "./components/Chatbot";
import { FirmwareBuildOverlay } from "./components/FirmwareBuildOverlay";
import { StressMonitor } from "./components/StressMonitor";
import { SoundManager } from "./audio";

import { ElectronFlow } from "./components/ElectronFlow";

export default function App() {
  const [selectedSkill, setSelectedSkill] = useState<Skill>(SKILLS[0]); // default to C
  const [copiedSkillCode, setCopiedSkillCode] = useState(false);
  const [isBuildingFirmware, setIsBuildingFirmware] = useState(false);
  const [typingText, setTypingText] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(SoundManager.isEnabled());
  const [desktopMode, setDesktopMode] = useState(false);

  // Desktop mode effect
  useEffect(() => {
    const viewport = document.querySelector('meta[name="viewport"]');
    
    if (desktopMode) {
      // 1. Update meta viewport for real mobile devices
      if (viewport) {
        viewport.setAttribute("content", "width=1280, initial-scale=1.0");
      }
      
      // 2. Use CSS zoom hack for desktop preview panels (AI Studio)
      const handleResize = () => {
        const currentZoom = parseFloat(document.documentElement.style.zoom) || 1;
        const physicalWidth = window.innerWidth * currentZoom;
        
        if (physicalWidth < 1280) {
          const newZoom = physicalWidth / 1280;
          document.documentElement.style.zoom = newZoom.toString();
        } else {
          document.documentElement.style.zoom = '1';
        }
      };
      
      window.addEventListener('resize', handleResize);
      handleResize();
      
      return () => {
        window.removeEventListener('resize', handleResize);
        document.documentElement.style.zoom = '1';
        if (viewport) viewport.setAttribute("content", "width=device-width, initial-scale=1.0");
      };
    } else {
      document.documentElement.style.zoom = '1';
      if (viewport) viewport.setAttribute("content", "width=device-width, initial-scale=1.0");
    }
  }, [desktopMode]);

  const roles = [
    "Embedded Software Engineer",
    "Firmware Developer",
    "Bare-Metal Systems Programmer",
    "ARM & Linux Specialist"
  ];
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // User feedback questionnaire states to satisfy "ask me relevant questions"
  const [feedbackAnswers, setFeedbackAnswers] = useState({
    title: "A",
    theme: "Dark Circuit Board",
    color: "Green + Black (Standard)",
    videoSupport: "Yes",
    priority: "Job Placement",
    mcuUsed: "STM32F4",
    additionalNotes: ""
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Typing effect hook
  useEffect(() => {
    const currentFullRole = roles[roleIndex];
    let timeoutId: NodeJS.Timeout;

    if (!isDeleting && charIndex === currentFullRole.length) {
      timeoutId = setTimeout(() => {
        setIsDeleting(true);
      }, 1500);
    } else if (isDeleting && charIndex === 0) {
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }, 400);
    } else {
      const speed = isDeleting ? 30 : 80;
      timeoutId = setTimeout(() => {
        setTypingText(
          isDeleting 
            ? currentFullRole.substring(0, charIndex - 1)
            : currentFullRole.substring(0, charIndex + 1)
        );
        setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
      }, speed);
    }

    return () => clearTimeout(timeoutId);
  }, [charIndex, isDeleting, roleIndex]);

  // Clock updating hook
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyCode = () => {
    SoundManager.playClick();
    setIsBuildingFirmware(true);
    // Actually copy text behind the scenes
    navigator.clipboard.writeText(selectedSkill.codeSnippet);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    SoundManager.playSelect();
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-zinc-100 flex flex-col selection:bg-[#00f2ff]/20 selection:text-[#00f2ff] antialiased font-sans">
      <FirmwareBuildOverlay 
        isVisible={isBuildingFirmware} 
        onComplete={() => {
          setIsBuildingFirmware(false);
          setCopiedSkillCode(true);
          setTimeout(() => setCopiedSkillCode(false), 2000);
        }} 
      />
      <ElectronFlow theme={feedbackAnswers.theme} />
      {/* 1. TOP NAV BAR */}
      <header className="sticky top-0 z-50 bg-[#07080d]/85 backdrop-blur-md border-b border-[#2a2d35] px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2.5 select-none" id="nav-branding">
            <div className="w-9 h-9 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-[#00f2ff] animate-pulse" />
            </div>
            <div>
              <span className="font-mono text-sm font-bold tracking-wider text-white block uppercase">{PERSONAL_INFO.name}</span>
              <span className="text-[9px] text-[#636875] font-mono tracking-widest block uppercase font-bold">SYS_CORE_V4.0</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-mono tracking-wider text-[#636875] select-none font-bold">
            <a href="#hero" className="hover:text-[#00f2ff] transition-colors">[01] INTRO</a>
            <a href="#skills" className="hover:text-[#00f2ff] transition-colors">[02] COGNITIVE</a>
            <a href="#projects" className="hover:text-[#00f2ff] transition-colors">[03] EMULATORS</a>
            <a href="#timeline" className="hover:text-[#00f2ff] transition-colors">[04] NVRAM</a>
            <a href="#terminal" className="hover:text-[#00f2ff] transition-colors">[05] SHELL</a>
            <a href="#customization" className="hover:text-[#00f2ff] transition-colors text-[#00f2ff] font-extrabold animate-pulse">[!] SYSTEM_FEEDBACK</a>
          </nav>

          {/* UTC Clock, Audio Toggle, Desktop Toggle & Email contact trigger */}
          <div className="flex items-center gap-4 text-xs font-mono text-[#636875]">
            <button 
              onClick={() => {
                SoundManager.playClick();
                setDesktopMode(!desktopMode);
              }}
              className="flex items-center gap-1.5 hover:text-[#00f2ff] transition-colors"
              title={desktopMode ? "Switch to Mobile View" : "Force Desktop View"}
            >
              {desktopMode ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
            </button>
            <button 
              onClick={() => {
                const newState = SoundManager.toggle();
                setAudioEnabled(newState);
              }}
              className="hidden lg:flex items-center gap-1.5 hover:text-[#00f2ff] transition-colors"
              title="Toggle system audio feedback"
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <div className="hidden lg:flex items-center gap-1.5 bg-[#0c0d10] border border-[#2a2d35] px-3 py-1.5 rounded-none text-[10px] tracking-wider select-none font-bold">
              <Clock className="w-3.5 h-3.5 text-[#636875]" />
              {currentTime || "RECORDING CLOCK"}
            </div>
            <a 
              href={`mailto:${PERSONAL_INFO.email}`}
              id="cta-email-header"
              className="px-3 bg-[#14161c] hover:bg-[#2a2d35] py-1.5 rounded-none border border-[#2a2d35] text-[#00f2ff] font-bold font-mono tracking-wider hover:border-[#00f2ff] transition-all flex items-center gap-1 cursor-pointer uppercase text-[10px] tracking-widest"
            >
              PING.MAIL
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTAINER FRAME */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-24">

        {/* SECTION 1: HERO / CHIP PORTAL */}
        <section id="hero" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[500px] snap-start scroll-mt-24">
          <div className="lg:col-span-6 space-y-6 md:space-y-8 text-left" id="card-hero-profile">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-none bg-[#00f2ff]/10 border border-[#00f2ff]/30 font-mono text-[10px] tracking-widest text-[#00f2ff] font-bold uppercase select-none animate-pulse">
                <ShieldCheck className="w-3.5 h-3.5" />
                LOW-LEVEL SILICON COMPILER IS ACTIVE
              </span>
              
              <h1 className="text-4xl md:text-5xl font-sans font-extrabold text-white tracking-tight leading-none uppercase">
                Sambit Maharana
              </h1>

              {/* Dynamic typed role subtitle */}
              <div className="h-8 font-mono text-[#00f2ff] text-base md:text-lg flex items-center select-none font-bold">
                <span>&gt; {typingText}</span>
                <span className="w-2.5 h-4.5 bg-[#00f2ff] ml-1.5 animate-pulse inline-block" />
              </div>
            </div>

            <p className="text-sm md:text-base text-[#a0a5b0] leading-relaxed font-sans select-text">
              {PERSONAL_INFO.bio}
            </p>

            <div className="flex flex-wrap gap-3">
              <a 
                href="#terminal" 
                id="hero-shell-cta"
                className="p-3 px-5 border border-[#00f2ff] bg-[#00f2ff]/5 hover:bg-[#00f2ff] text-[#00f2ff] hover:text-black font-mono font-bold text-xs rounded-none transition-all flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Terminal className="w-4 h-4 fill-current" />
                SSH TERMINAL SHELL
              </a>
              <a 
                href="#projects" 
                id="hero-emulators-cta"
                className="p-3 px-5 bg-[#14161c] hover:bg-[#2a2d35] text-[#a0a5b0] hover:text-white font-mono text-xs rounded-none border border-[#2a2d35] transition-all flex items-center gap-1.5 cursor-pointer uppercase font-bold tracking-wider"
              >
                <Layers className="w-4 h-4 text-[#636875]" />
                DEVICE EMULATORS
              </a>
            </div>

            {/* Quick Specs micro panel */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#2a2d35] pt-6 text-[11px] font-mono select-none">
              <div className="space-y-1">
                <span className="text-[#636875] block uppercase font-bold">ISA Target</span>
                <span className="text-[#a0a5b0] block font-bold">ARM Cortex-H7 / v7E-M</span>
              </div>
              <div className="space-y-1">
                <span className="text-[#636875] block uppercase font-bold">Main Peripherals</span>
                <span className="text-[#a0a5b0] block font-bold">DMA, USART, I2C, GPIO</span>
              </div>
              <div className="space-y-1">
                <span className="text-[#636875] block uppercase font-bold">Operating System</span>
                <span className="text-[#a0a5b0] block font-bold">Bare-Metal / FreeRTOS</span>
              </div>
            </div>
          </div>

          {/* Microcontroller interactive Canvas widget */}
          <div className="lg:col-span-6 bg-[#0c0d10] border border-[#2a2d35] rounded-none h-[380px] flex items-center justify-center p-2 relative shadow-2xl overflow-hidden">
            <ThreeDMCU />
          </div>
        </section>


        {/* SECTION 2: SKILL GALAXY MESH & DETAILS */}
        <section id="skills" className="space-y-8 snap-start scroll-mt-24">
          <div className="text-left space-y-2 select-none">
            <span className="font-mono text-xs text-[#636875] tracking-wider block font-bold uppercase">// CAPACITANCE REGISTER MATRIX</span>
            <h2 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase">
              INTERACTIVE COGNITIVE GALAXY
            </h2>
            <p className="text-xs text-[#a0a5b0] font-medium max-w-xl">
              Drag on the planetary grid to spin. Selecting any orbiting node queries its hardware specifications, years of experience, and directly streams register assembly routines or Python code libraries.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* 3D Fibonacci Sphere Orb Canvas */}
            <div className="lg:col-span-6 bg-[#0c0d10] border border-[#2a2d35]/50 rounded-none p-4 flex items-center justify-center h-[420px] shadow-inner relative overflow-hidden">
              <ThreeDSkillsGalaxy 
                onSelectSkill={(skill) => setSelectedSkill(skill)} 
                activeSkillName={selectedSkill.name} 
              />
            </div>

            {/* Selected node register data card details */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-[#14161c] border border-[#2a2d35] rounded-none p-6 shadow-xl relative" id="card-skill-register">
              {/* Abs grid bg */}
              <div className="absolute right-0 top-0 w-32 h-32 opacity-[0.03] bg-[radial-gradient(#00f2ff_2px,transparent_2px)] [background-size:12px_12px] pointer-events-none" />

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#2a2d35] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#00f2ff] font-mono border border-[#00f2ff]/30 bg-[#0c0d10] px-2 py-0.5 rounded-none select-none uppercase font-bold">
                      {selectedSkill.category}
                    </span>
                    <span className="text-xs text-[#636875] font-mono uppercase font-bold select-none">NODE_REG</span>
                  </div>
                  <span className="font-mono text-xs text-[#636875] text-right uppercase selection:bg-emerald-950 font-bold">
                    Confidence: <span className="text-[#00f2ff] font-bold">{selectedSkill.level}%</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold font-sans text-white uppercase tracking-tight">{selectedSkill.name}</h3>
                  <p className="text-xs text-[#a0a5b0] leading-relaxed font-sans">{selectedSkill.description}</p>
                </div>

                {/* Micro metrics */}
                <div className="grid grid-cols-2 gap-4 my-2 font-mono select-none">
                  <div className="p-2.5 bg-[#0c0d10] border border-[#2a2d35] rounded-none">
                    <span className="text-[8px] text-[#636875] block uppercase font-bold">Continuous Utilization</span>
                    <span className="text-xs text-[#a0a5b0] font-bold">{selectedSkill.experienceYears} Years</span>
                  </div>
                  <div className="p-2.5 bg-[#0c0d10] border border-[#2a2d35] rounded-none">
                    <span className="text-[8px] text-[#636875] block uppercase font-bold">Verified Registries</span>
                    <span className="text-xs text-[#a0a5b0] font-bold">{selectedSkill.projectsCount} Projects</span>
                  </div>
                </div>

                {/* Mini Code panel block */}
                <div className="space-y-1.5 text-left">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[#636875] font-mono uppercase flex items-center gap-1 select-none font-bold">
                      <MessageSquareCode className="w-3.5 h-3.5 text-[#636875]" />
                      Compiled Firmware Code Stream (Segment)
                    </span>
                    <button 
                      onClick={handleCopyCode}
                      className="text-[#636875] hover:text-white font-mono flex items-center justify-center gap-1.5 hover:bg-[#0c0d10] w-[80px] py-1 rounded-none border border-[#2a2d35] select-none cursor-pointer text-[9px] uppercase font-bold transition-all"
                    >
                      {copiedSkillCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#00f2ff]" />
                          COPIED
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#636875]" />
                          COPY
                        </>
                      )}
                    </button>
                  </div>
                  <div className="relative overflow-hidden rounded-none bg-[#0c0d10] border border-[#2a2d35] p-4 max-h-[160px] overflow-y-auto select-all custom-scrollbar">
                    <pre className="font-mono text-[10px] text-[#00f2ff] leading-normal font-medium">
                      <code>{selectedSkill.codeSnippet}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* SECTION 3: SYSTEM EMULATORS & SIMULATORS */}
        <section id="projects" className="space-y-8 snap-start scroll-mt-24">
          <div className="text-left space-y-2 select-none">
            <span className="font-mono text-xs text-[#636875] tracking-wider block font-bold uppercase">// HARDWARE HARD-CORE PERFORMANCE LABS</span>
            <h2 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase">
              ACTIVE LOOP EMULATORS
            </h2>
            <p className="text-xs text-[#a0a5b0] font-medium max-w-xl">
              Simulate actual registers data propagation across microchip USART structures, or adjust computer vision hyperparameters scale parameters dynamically to review resource latency variations on edge models.
            </p>
          </div>

          <ProjectSimulator />
        </section>


        {/* SECTION 4: CIRCUITBOARD TIMELINE */}
        <section id="timeline" className="space-y-8 snap-start scroll-mt-24">
          <div className="text-left space-y-2 select-none">
            <span className="font-mono text-xs text-[#636875] tracking-wider block font-bold uppercase">// NON-VOLATILE ACCUMULATION LOGS (NVRAM)</span>
            <h2 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase">
              EXPERIENCE REGISTER MAP
            </h2>
          </div>

          <div className="max-w-4xl mx-auto py-6">
            <ExperienceTimeline />
          </div>
        </section>


        {/* SECTION 5: RETRO LINUX SHELL (LIVE GEMINI INTERACTIVE IN THE CLI) */}
        <section id="terminal" className="space-y-8 snap-start scroll-mt-24">
          <div className="text-left space-y-2 select-none">
            <span className="font-mono text-xs text-[#636875] tracking-wider block font-bold uppercase">// SECURE SATELLITE SYSTEM LINK</span>
            <h2 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase">
              EMBEDDED LINUX CONSOLE
            </h2>
            <p className="text-xs text-[#a0a5b0] font-medium max-w-xl">
              Type standard CLI instructions or challenge search sequences to his AI Copilot agent directly through the <span className="text-[#00f2ff] font-bold">'ask &lt;query&gt;'</span> script directive (fully backed client-side or server-side).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto items-stretch">
            <div className="lg:col-span-8 shadow-2xl h-full flex flex-col">
              <InteractiveTerminal />
            </div>
            <div className="lg:col-span-4 flex flex-col">
              <StressMonitor />
            </div>
          </div>
        </section>


        {/* SECTION 6: INTERACTIVE QUESTIONNAIRE */}
        <section id="customization" className="space-y-8 border bg-[#0c0d10] p-6 md:p-8 rounded-none border-[#2a2d35] relative snap-start scroll-mt-24">
          {/* Neon corner flare effect */}
          <div className="absolute left-0 bottom-0 w-24 h-24 opacity-[0.03] bg-[radial-gradient(#00f2ff_2px,transparent_2px)] [background-size:6px_6px]" />

          <div className="text-left space-y-2 select-none">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#00f2ff] animate-pulse" />
              <span className="font-mono text-xs text-[#00f2ff] tracking-wider block font-bold uppercase">Sambit: Answer Questionnaire for Your Website Iteration</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight uppercase text-white">
              Portfolio Optimization Console
            </h2>
            <p className="text-xs text-[#a0a5b0] font-medium leading-relaxed max-w-2xl">
              I raised these <span className="text-[#00f2ff] font-bold">8 critical design questions</span> to help us customize this app to align perfectly with your career intentions. Choose your options, leave notes, and hit submit to lock in your selections!
            </p>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 text-left">
            
            {/* Q1 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">1. Personal Branding Title Preference</label>
              <select 
                value={feedbackAnswers.title}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, title: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="A">Embedded Software Engineer (Recommended)</option>
                <option value="B">Embedded Linux Engineer</option>
                <option value="C">Firmware Engineer</option>
                <option value="D">Embedded AI Engineer</option>
              </select>
            </div>

            {/* Q2 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">2. Cyber Aesthetic Theme Choice</label>
              <select 
                value={feedbackAnswers.theme}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, theme: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="Dark Circuit Board">Futuristic Minimalist Circuit Board (Adopted)</option>
                <option value="Cyberpunk Neon">Cyberpunk Neon Pink & Blue</option>
                <option value="Space Galaxy">Space Galaxy Dark Stars</option>
                <option value="Iron Man Jarvis">Iron Man JARVIS Interactive HUD</option>
              </select>
            </div>

            {/* Q3 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">3. Color Palette Combination</label>
              <select 
                value={feedbackAnswers.color}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, color: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="Green + Black (Standard)">Emerald Green + Circuit Cyan + Coal (Optimized)</option>
                <option value="Blue + Cyan">Ice Blue + Electric Cyan</option>
                <option value="Purple + Pink">Neon Amethyst + Pink Orchid</option>
                <option value="Orange + Black">Industrial Amber + Graphite Black</option>
              </select>
            </div>

            {/* Q4 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">4. Include YouTube Project Videos?</label>
              <select 
                value={feedbackAnswers.videoSupport}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, videoSupport: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="Yes">Yes, support dynamic video frame overlays</option>
                <option value="No">No, stick to custom register simulation panels (cleaner)</option>
              </select>
            </div>

            {/* Q5 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">5. Target Recruiter Intention</label>
              <select 
                value={feedbackAnswers.priority}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, priority: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="Job Placement">Full-time Job Placement (Most important)</option>
                <option value="Internship Conversion">Internship Convert Optimization</option>
                <option value="Freelancing">Freelance Direct Consults</option>
                <option value="Master's Applications">Universities Higher Education Applications</option>
              </select>
            </div>

            {/* Q6 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">6. Core Dev Micromodule Model</label>
              <select 
                value={feedbackAnswers.mcuUsed}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, mcuUsed: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] outline-none focus:border-[#00f2ff] transition-colors"
              >
                <option value="STM32F4">STM32F401 / STM32F411 (Discovery)</option>
                <option value="STM32F7">STM32F767 / STM32H753 (High-Core Performance)</option>
                <option value="FreeRTOS">Integrated FreeRTOS Thread Structures</option>
                <option value="BareMetal">Strict baremetal, HAL-less programming only</option>
              </select>
            </div>

            {/* Additional inputs notes */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[11px] font-mono text-[#636875] block uppercase font-bold">7. Additional links, instructions, or specific screenshots metadata (optional)</label>
              <textarea 
                value={feedbackAnswers.additionalNotes}
                onChange={(e) => setFeedbackAnswers(p => ({ ...p, additionalNotes: e.target.value }))}
                className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none p-2 text-xs text-[#a0a5b0] h-20 outline-none focus:border-[#00f2ff] font-mono resize-none transition-colors"
                placeholder="Include customized GitHub URLs, specific serial registers names, or references..."
              />
            </div>

            <div className="md:col-span-2 flex items-center justify-between mt-3 text-xs">
              <div className="text-[#636875] font-mono flex items-center gap-1.5 select-none font-bold">
                <Settings className="w-4 h-4 text-[#636875]" />
                Selected parameters will sync to state.
              </div>
              <button
                type="submit"
                id="submit-customization-btn"
                className="py-2.5 px-6 border border-[#00f2ff] bg-transparent hover:bg-[#00f2ff] hover:text-black font-mono font-bold text-xs rounded-none transition-all cursor-pointer text-[#00f2ff] uppercase tracking-wider"
              >
                LOCK SELECTIONS & GENERATE REPORT
              </button>
            </div>
          </form>

          {formSubmitted && (
            <div className="mt-6 p-4 rounded-none bg-[#14161c]/50 border border-[#00f2ff]/30 text-left font-mono text-xs text-[#00f2ff] animate-fade-in" id="feedback-success-report">
              <h4 className="font-bold border-b border-[#2a2d35] pb-1.5 mb-2 uppercase flex items-center gap-1.5 select-none">
                <Check className="w-3.5 h-3.5 text-[#00f2ff]" />
                REPORT REGISTER LOGS PREPARED SUCCESSFULLY:
              </h4>
              <p className="text-[11px] text-[#a0a5b0] leading-relaxed mb-3">
                Parameters registered! This mock config is saved to UI state. Copy this report summary to paste into our chat context if you want to further tweak the visual design or add specific data:
              </p>
              <div className="p-3 bg-[#0c0d10] rounded-none border border-[#2a2d35] text-[10.5px] italic text-[#636875] select-all space-y-1 font-bold">
                <div>// COMPILER CONFIG REPORT SUMMARY:</div>
                <div>- BRAND TITLE OPTION: {feedbackAnswers.title} ({roles[roles.findIndex((v, i) => i === { A: 0, B: 1, C: 2, D: 3 }[feedbackAnswers.title as "A"|"B"|"C"|"D"]) || 0]})</div>
                <div>- CYBER THEME: {feedbackAnswers.theme}</div>
                <div>- COLOR SCHEME: {feedbackAnswers.color}</div>
                <div>- VIDEO HOOK OVERLAYS: {feedbackAnswers.videoSupport}</div>
                <div>- RECRUITING FOCUS: {feedbackAnswers.priority}</div>
                <div>- PREFERRED CHIP MODEL: {feedbackAnswers.mcuUsed}</div>
                {feedbackAnswers.additionalNotes && <div>- CUSTOM NOTES REGISTER: "{feedbackAnswers.additionalNotes}"</div>}
              </div>
            </div>
          )}
        </section>


        {/* SECTION 7: DIRECT HOLOGRAPH CONTACT CHANNELS */}
        <section id="contact" className="space-y-8 snap-start scroll-mt-24 pb-24">
          <div className="text-left space-y-2 select-none">
            <span className="font-mono text-xs text-[#636875] tracking-wider block font-bold uppercase">// TELEMETRY INTEROP CONNECTION BUS</span>
            <h2 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase">
              RECRUITER TRANSACTIONS
            </h2>
          </div>

          <HolographicContact />
        </section>

      </main>

      {/* 3. RETRO FOOTER */}
      <footer className="mt-16 border-t border-[#2a2d35] bg-black/60 py-8 px-6 text-xs text-[#636875] select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono font-bold">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#636875]" />
            <span>Sambit Maharana &bull; Low-Level Hardware Solutions Group</span>
          </div>
          <SystemBattery />
          <div className="text-[10px] text-[#636875] tracking-wider">
            COMPILED IN STACK VIA VITE-REACT-EXPRESS-ESBUILD &bull; 2026-06-04
          </div>
          <div className="hover:text-[#00f2ff] transition-all flex items-center gap-1 text-[10px]">
            <span>STABLE GATEWAY</span>
            <span className="w-1.5 h-1.5 rounded-none bg-[#00f2ff] animate-ping" />
          </div>
        </div>
      </footer>
      <Chatbot 
        onSkillLinkClick={(skillName) => {
          const skill = SKILLS.find(s => s.name === skillName);
          if (skill) {
            setSelectedSkill(skill);
            SoundManager.playSelect();
            // Try to find if there's an element to scroll to, otherwise default to top
            document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" });
          }
        }}
      />
    </div>
  );
}
