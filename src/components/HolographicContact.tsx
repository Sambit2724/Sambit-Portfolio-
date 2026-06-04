/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Mail, Linkedin, Github, Download, Copy, Check, Info, Server, Activity, Terminal, MessageCircle, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { PERSONAL_INFO } from "../data";

export const HolographicContact: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [telemetry, setTelemetry] = useState({
    vcc: 1.21,
    clk: 168.0,
    temp: 36.8,
    upSeconds: 0
  });

  // Simulated compiler state for resume down
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilationProgress, setCompilationProgress] = useState(0);
  const [compileStatus, setCompileStatus] = useState("");

  useEffect(() => {
    // Simulate real-time micro-pin board clock drift / telemetry
    const timer = setInterval(() => {
      setTelemetry((prev) => ({
        vcc: +(1.20 + Math.sin(Date.now() * 0.001) * 0.015).toFixed(3),
        clk: +(168.00 + Math.cos(Date.now() * 0.0005) * 0.03).toFixed(2),
        temp: +(36.5 + Math.sin(Date.now() * 0.0002) * 0.6).toFixed(1),
        upSeconds: prev.upSeconds + 1
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(PERSONAL_INFO.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const executeCompilation = () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setCompilationProgress(0);
    setCompileStatus("Connecting to ST-Link asset compiler toolchain...");

    const steps = [
      { progress: 20, text: "Fetching Sambit_Maharana_Resume.md from core flash..." },
      { progress: 45, text: "Running pandoc PDF processor engine (A4 format, monospace font)..." },
      { progress: 75, text: "Linking verified signature keys (GPG signed digest)..." },
      { progress: 95, text: "Generating binary packet bytearray buffer..." },
      { progress: 100, text: "Compilation SUCCESS! Initiating download block to host browser." }
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      if (currentStepIdx < steps.length) {
        const step = steps[currentStepIdx];
        setCompilationProgress(step.progress);
        setCompileStatus(step.text);
        currentStepIdx++;
      } else {
        clearInterval(interval);
        // Trigger simulated/real transfer
        setTimeout(() => {
          setIsCompiling(false);
          setCompileStatus("");
          // Open PDF fallback
          window.open("https://github.com/sambit-maharana", "_blank");
        }, 1500);
      }
    }, 850);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          display: inline-block;
          animation: marquee 20s linear infinite;
        }
      `}</style>
      
      {/* 1. Holographic Telemetry Board */}
      <div className="lg:col-span-5 bg-[#0c0d10] border border-[#2a2d35] rounded-none p-5 flex flex-col justify-between overflow-hidden relative shadow-[0_0_20px_rgba(0,0,0,0.4)]">
        {/* Abstract metallic board circuit lines */}
        <div className="absolute right-0 top-0 w-32 h-32 opacity-[0.03] bg-[radial-gradient(#00f2ff_2px,transparent_2px)] [background-size:8px_8px] pointer-events-none" />

        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-[#2a2d35] pb-2.5">
            <span className="font-mono text-xs text-[#00f2ff] font-bold flex items-center gap-1.5 uppercase select-none">
              <Server className="w-4 h-4 text-[#00f2ff]" />
              S_TELEMETRY DIAG (SYSTEMTick)
            </span>
            <span className="font-mono text-[9px] text-[#636875] border border-[#2a2d35] px-1.5 py-0.5 rounded-none bg-[#14161c] uppercase font-bold select-none">
              MCU: STM32H753
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] flex flex-col justify-center">
              <span className="text-[9px] text-[#636875] font-mono uppercase tracking-wider block font-bold">VDD Core Voltage</span>
              <span className="text-sm font-mono font-bold text-[#00f2ff] mt-1">{telemetry.vcc} V</span>
              <span className="text-[8px] text-[#636875] font-mono mt-0.5">&plusmn;0.015V Ripple safe</span>
            </div>

            <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] flex flex-col justify-center">
              <span className="text-[9px] text-[#636875] font-mono uppercase tracking-wider block font-bold">SYSCLK CPU Frequency</span>
              <span className="text-sm font-mono font-bold text-white mt-1">{telemetry.clk} MHz</span>
              <span className="text-[8px] text-[#636875] font-mono mt-0.5">PLL Multiplier Source</span>
            </div>

            <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] flex flex-col justify-center">
              <span className="text-[9px] text-[#636875] font-mono uppercase tracking-wider block font-bold">Die Node Temperature</span>
              <span className="text-sm font-mono font-bold text-amber-500 mt-1">{telemetry.temp} &deg;C</span>
              <span className="text-[8px] text-[#636875] font-mono mt-0.5">ADC_IN16 Sensor core</span>
            </div>

            <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] flex flex-col justify-center">
              <span className="text-[9px] text-[#636875] font-mono uppercase tracking-wider block font-bold">Clock Up-Time</span>
              <span className="text-sm font-mono font-bold text-[#00f2ff] mt-1">{telemetry.upSeconds} s</span>
              <span className="text-[8px] text-[#636875] font-mono mt-0.5">SystemTick cycle count</span>
            </div>
          </div>
        </div>

        {/* Status indicator bar */}
        <div className="mt-8 border-t border-[#2a2d35] pt-3 flex items-center justify-between text-[10px] text-[#636875] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[#00f2ff] animate-ping" />
            <span className="text-[#00f2ff] font-bold uppercase">REGISTER CORE OK</span>
          </div>
          <div className="text-[9px] text-[#636875] font-bold">
            LOAD: {(3.2 + Math.cos(Date.now() * 0.001) * 0.5).toFixed(1)}% &bull; CORES: 1
          </div>
        </div>
      </div>

      {/* 2. Physical Links Panel */}
      <div className="lg:col-span-7 bg-[#14161c] border border-[#2a2d35] rounded-none p-5 flex flex-col justify-between overflow-hidden">
        <div className="space-y-4">
          <h3 className="font-mono text-xs text-white font-bold uppercase select-none border-b border-[#2a2d35] pb-2.5">
            Connect & Interface Channels
          </h3>
          
          {/* Scrolling Marquee */}
          <div className="w-full overflow-hidden whitespace-nowrap border-y border-[#2a2d35] py-1.5 bg-[#0c0d10] relative">
            <div className="animate-marquee text-[10px] font-mono text-[#00f2ff] font-bold uppercase tracking-wider">
              /// SECURE LINK ESTABLISHED // RECRUITER CHANNEL OPEN // SCAN HORIZON QR CODE TO SYNC LINKEDIN /// SYSTEM ONLINE /// 
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <p className="text-xs text-[#a0a5b0] leading-relaxed font-sans flex-1 select-text">
              I am always eager to discuss embedded architectures, firmware contracts, device driver development, or full-time opportunities. Click an interface connection below or copy my physical address directly.
            </p>
            <div className="flex-shrink-0 bg-[#0c0d10] p-2 border border-[#2a2d35] flex flex-col items-center justify-center gap-1.5">
               <span className="text-[8px] text-[#00f2ff] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                 <QrCode className="w-3 h-3" /> Connect Mobile
               </span>
               <div className="bg-white p-1">
                 <QRCodeSVG value={PERSONAL_INFO.linkedin} size={60} />
               </div>
            </div>
          </div>

          <div className="my-4 flex flex-col gap-3">
            {/* Click to copy email addresses */}
            <div className="flex items-center justify-between bg-[#0c0d10] border border-[#2a2d35] p-3 rounded-none hover:border-[#00f2ff]/30 transition-all select-all">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center">
                  <Mail className="w-4 h-4 text-[#00f2ff]" />
                </div>
                <div>
                  <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold">Direct Mailbox Pin</span>
                  <span className="text-xs font-mono text-zinc-200">{PERSONAL_INFO.email}</span>
                </div>
              </div>
              <button
                onClick={handleCopyEmail}
                className="w-[80px] py-1.5 flex justify-center rounded-none bg-[#14161c] hover:bg-[#2a2d35] text-[10px] font-mono border border-[#2a2d35] text-[#a0a5b0] hover:text-[#00f2ff] transition-all items-center gap-1 select-none cursor-pointer uppercase font-bold"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#00f2ff]" />
                    COPIED
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    COPY
                  </>
                )}
              </button>
            </div>

            {/* Social media direct icons row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-none bg-[#0c0d10] border border-[#2a2d35] hover:border-[#00f2ff] transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center">
                  <Linkedin className="w-4 h-4 text-[#00f2ff] group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold">Network Host</span>
                  <span className="text-xs font-mono text-[#a0a5b0] font-bold group-hover:text-white transition-colors">LinkedIn</span>
                </div>
              </a>

              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-none bg-[#0c0d10] border border-[#2a2d35] hover:border-[#00f2ff] transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center">
                  <Github className="w-4 h-4 text-[#a0a5b0] group-hover:text-[#00f2ff] transition-colors" />
                </div>
                <div>
                  <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold">Source Repo</span>
                  <span className="text-xs font-mono text-[#a0a5b0] font-bold group-hover:text-white transition-colors">GitHub</span>
                </div>
              </a>
              
              <a
                href={`https://wa.me/${PERSONAL_INFO.whatsapp?.replace(/[^0-9]/g, "")}?text=Hi%20Sambit,%20I%20saw%20your%20portfolio.`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-none bg-[#0c0d10] border border-[#2a2d35] hover:border-[#25D366] transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-[#25D366] group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold">Direct Msg</span>
                  <span className="text-xs font-mono text-[#a0a5b0] font-bold group-hover:text-white transition-colors">WhatsApp</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Dynamic Simulated download button */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#2a2d35] pt-4">
          {/* Compilation diagnostic panel when compiling */}
          {isCompiling && (
            <div className="p-3 bg-[#0c0d10] border border-[#00f2ff]/30 font-mono text-[10px] space-y-1">
              <div className="flex justify-between font-bold text-[#00f2ff]">
                <span className="flex items-center gap-1.5 animate-pulse">
                  <Terminal className="w-3.5 h-3.5" />
                  STLINK-V3 COMPILING RESUME...
                </span>
                <span>{compilationProgress}%</span>
              </div>
              <p className="text-[#636875] italic leading-relaxed">{compileStatus}</p>
              <div className="w-full bg-[#14161c] h-1.5 border border-[#2a2d35]">
                <div 
                  className="bg-[#00f2ff] h-full transition-all duration-300"
                  style={{ width: `${compilationProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[10px] text-[#636875] font-mono flex items-center gap-1 select-none font-bold">
              <Info className="w-3.5 h-3.5 text-[#00f2ff]" />
              PDF RECONSTRUCTED MATRIX CODE (v4.0.2)
            </div>
            <button
              onClick={executeCompilation}
              disabled={isCompiling}
              className="p-2.5 px-4 border border-[#00f2ff] hover:bg-[#00f2ff] hover:text-black font-mono font-bold text-xs rounded-none flex items-center justify-center gap-2 px-6 transition-all cursor-pointer text-[#00f2ff] bg-transparent uppercase tracking-wider disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#00f2ff]"
            >
              <Download className="w-4 h-4" />
              {isCompiling ? "PACKAGING BINARY..." : "COMPILE & DOWNLOAD RESUME"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
