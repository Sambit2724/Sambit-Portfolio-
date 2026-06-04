/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Send, TerminalSquare } from "lucide-react";
import { SKILLS, PROJECTS, TIMELINE, CERTIFICATIONS, PERSONAL_INFO } from "../data";

interface TerminalLine {
  text: string;
  type: "input" | "output" | "error" | "system" | "success" | "header";
}

export const InteractiveTerminal: React.FC = () => {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<TerminalLine[]>([
    { text: "Initializing STM32 CPU kernel modules...", type: "system" },
    { text: "Mounting partition system: RootFS OK", type: "system" },
    { text: "Connecting serial bridge to Sambit Maharana board core...", type: "system" },
    { text: "Connection STABLE (115200bps, 8-N-1 format, direct terminal)", type: "success" },
    { text: "==========================================================", type: "header" },
    { text: "Welcome to Sambit Maharana's Live Embedded System Console!", type: "header" },
    { text: "Type 'help' to examine available peripheral binary commands.", type: "output" },
    { text: "Type 'ask <question>' to query Sambit's AI Copilot agent directly.", type: "output" },
    { text: "==========================================================", type: "header" }
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isCrtMode, setIsCrtMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Command Tab Completions list
  const commands = ["help", "skills", "projects", "experience", "certifications", "contact", "clear", "ask"];

  useEffect(() => {
    // Auto-scroll terminal frame to base
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  useEffect(() => {
    focusInput();
  }, []);

  const handleTabComplete = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.trim().split(" ");
      if (parts.length === 0) return;
      
      const lastWord = parts[parts.length - 1].toLowerCase();
      const match = commands.find(c => c.startsWith(lastWord));
      
      if (match) {
        if (parts.length === 1) {
          setInput(match);
        } else {
          parts[parts.length - 1] = match;
          setInput(parts.join(" "));
        }
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[commandHistory.length - 1 - nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[commandHistory.length - 1 - nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    const cmdStr = input.trim();
    if (!cmdStr) return;

    // Record to history prompt list
    setHistory((prev) => [...prev, { text: `root@sambit-stm32:~# ${cmdStr}`, type: "input" }]);
    setCommandHistory((prev) => [...prev, cmdStr]);
    setHistoryIndex(-1);
    setInput("");

    const parts = cmdStr.split(" ");
    const primary = parts[0].toLowerCase();
    const argStr = parts.slice(1).join(" ");

    // Handle parsing
    switch (primary) {
      case "help":
        setHistory((prev) => [
          ...prev,
          { text: "S_FIRMWARE BINARY UTILITIES: ", type: "header" },
          { text: "  help            - Display this diagnostics prompt directory.", type: "output" },
          { text: "  skills          - Stream STM32 peripheral and language architectures.", type: "output" },
          { text: "  projects        - Query registry codes for registerUSART / faceML nodes.", type: "output" },
          { text: "  experience      - Dump historical career timeline logs (Moschip Intern).", type: "output" },
          { text: "  certifications  - Output credential certificates metadata.", type: "output" },
          { text: "  contact         - Fetch active UART physical address contacts.", type: "output" },
          { text: "  clear           - Purge virtual register memory views.", type: "output" },
          { text: "  ask <query>     - Query Sambit's connected Gemini AI Copilot directly.", type: "output" },
          { text: "                    (e.g., 'ask what microcontrollers does Sambit know?')", type: "output" }
        ]);
        break;

      case "clear":
        setHistory([]);
        break;

      case "skills":
        setHistory((prev) => [
          ...prev,
          { text: "====== ACTIVE COGNITIVE REGISTER SKILLS ======", type: "header" },
          ...SKILLS.map(s => ({
            text: `  [${s.category.toUpperCase()}] ${s.name.padEnd(16)} | EXP: ${s.experienceYears}y | PROJ: ${s.projectsCount} | CONFIDENCE: ${s.level}%`,
            type: "success" as const
          })),
          { text: "==============================================", type: "header" }
        ]);
        break;

      case "projects":
        setHistory((prev) => {
          const lines: TerminalLine[] = [
            { text: "====== REGISTERED SYSTEM HARDWARE SCHEMATICS ======", type: "header" }
          ];

          PROJECTS.forEach(p => {
            lines.push({ text: `\nPROJECT ID: ${p.id.toUpperCase()}`, type: "header" });
            lines.push({ text: `  Title:   ${p.title}`, type: "output" });
            lines.push({ text: `  Sub:     ${p.subtitle}`, type: "output" });
            lines.push({ text: `  Stack:   ${p.tech.join(", ")}`, type: "output" });
            lines.push({ text: `  Outcome: ${p.metricLabel}: ${p.metricValue}`, type: "success" });
            lines.push({ text: `  Brief:   ${p.description}`, type: "output" });
          });

          lines.push({ text: "\n==============================================", type: "header" });
          return [...prev, ...lines];
        });
        break;

      case "experience":
        setHistory((prev) => [
          ...prev,
          { text: "====== EXPERIENCE LOG DUMPS (NVRAM_0) ======", type: "header" },
          ...TIMELINE.map(t => ({
            text: `  [${t.year}] ${t.role} @ ${t.company}\n  Loc: ${t.location}\n  Duties: ${t.description}\n  ${t.bullets.map(b => `  - ${b}`).join("\n  ")}`,
            type: "output" as const
          })),
          { text: "============================================", type: "header" }
        ]);
        break;

      case "certifications":
        setHistory((prev) => [
          ...prev,
          { text: "====== EXAM PROTOCOL CREDENTIALS ======", type: "header" },
          ...CERTIFICATIONS.map(c => ({
            text: `  [*] ${c.title} \n      Issuer: ${c.issuer}\n      Details: ${c.description}`,
            type: "output" as const
          })),
          { text: "=======================================", type: "header" }
        ]);
        break;

      case "contact":
        setHistory((prev) => [
          ...prev,
          { text: "====== SENSOR NODE ADDRESS DETAILS ======", type: "header" },
          { text: `  PHYSICAL CORE:  ${PERSONAL_INFO.name}`, type: "output" },
          { text: `  TITLE:          ${PERSONAL_INFO.title}`, type: "output" },
          { text: `  EMAIL INTEROP:  ${PERSONAL_INFO.email}`, type: "success" },
          { text: `  LINKEDIN REG:   ${PERSONAL_INFO.linkedin}`, type: "output" },
          { text: `  GITHUB GATEWAY: ${PERSONAL_INFO.github}`, type: "output" },
          { text: `  LOCATION COORD: ${PERSONAL_INFO.location}`, type: "output" },
          { text: "=========================================", type: "header" }
        ]);
        break;

      case "ask":
        if (!argStr) {
          setHistory((prev) => [
            ...prev,
            { text: "ERROR: Empty query. Usage: 'ask <question_text>'.", type: "error" },
            { text: "Example: 'ask What skills does Sambit excel in?'", type: "system" }
          ]);
          break;
        }

        setHistory((prev) => [...prev, { text: "Establishing satellite copilot proxy link to Gemini API...", type: "system" }]);

        try {
          const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: argStr })
          });

          if (!res.ok) {
            throw new Error("Server-side connection offline.");
          }

          const data = await res.json();
          setHistory((prev) => [...prev, { text: data.reply, type: "success" }]);
        } catch (err) {
          // Robust client fallback search matches
          const query = argStr.toLowerCase();
          let reply = "";

          if (query.includes("stm32") || query.includes("controller") || query.includes("micro")) {
            reply = "Sambit is highly proficient in the STM32F4/F7 series. He writes bare-metal register-level configurations (e.g. configuring RCC clocks, NVIC priorities, setting up DMA ring buffers, and direct interrupt servicing routines) and bypasses sluggish HAL libraries for ultra-low latency execution.";
          } else if (query.includes("c ") || query.includes("language") || query.includes("code")) {
            reply = "Sambit's primary coding language is C/C++. He has 4 years of embedded programming experience, compiling optimized codes for memory-constrained arm matrices, managing memory layout bounds safely, and scripting diagnostic testing in Python/Bash.";
          } else if (query.includes("linux") || query.includes("os") || query.includes("kernel")) {
            reply = "Sambit is comfortable with Embedded Linux environments, specifically compiling drivers, managing root file system mounting pathways, building custom scripts to auto-diagnostic serial pins, and configuring networking bridges on SBCs.";
          } else if (query.includes("moschip") || query.includes("intern") || query.includes("job") || query.includes("work")) {
            reply = "During his internship at Moschip Technologies in 2025, Sambit worked directly on firmware validations, configured kernel space interfaces on developer ARM boards, created testing automations in Python, and analyzed wave integrity parameters of bus signals.";
          } else {
            reply = `Sambit Maharana is an expert Embedded Firmware Engineer. He is proficient in Bare-metal STM32/ARM, low-level serial peripherals (UART, I2C, SPI), and Embedded Linux. You can download his detailed resume via the Floating Holographic Card panel or contact him directly at: ${PERSONAL_INFO.email}.`;
          }

          setHistory((prev) => [
            ...prev,
            { text: "Satellite link bypass enabled due to client isolation mode.", type: "system" },
            { text: reply, type: "success" }
          ]);
        }
        break;

      default:
        setHistory((prev) => [
          ...prev,
          { text: `sh: command not found: ${primary}. Type 'help' to review binary registries.`, type: "error" }
        ]);
        break;
    }
  };

  const containerClass = `relative overflow-hidden font-mono text-xs flex flex-col h-full min-h-[400px] w-full border rounded-none transition-colors shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
    isCrtMode ? "bg-[#050b05] border-[#1f4d15]" : "bg-[#0c0d10] border-[#2a2d35]"
  }`;

  const headerClass = `px-4 py-3 border-b flex justify-between items-center select-none transition-colors z-10 ${
    isCrtMode ? "bg-[#0a180a] border-[#1f4d15]" : "bg-[#14161c] border-[#2a2d35]"
  }`;

  const iconClass = `w-4 h-4 ${isCrtMode ? "text-[#5dfc3a]" : "text-[#00f2ff] animate-pulse"}`;
  const titleTextClass = `text-[11px] font-bold tracking-wider uppercase ${isCrtMode ? "text-[#3daf20]" : "text-[#a0a5b0]"}`;

  return (
    <div 
      onClick={focusInput}
      className={containerClass}
    >
      {/* Scanline Overlay */}
      {isCrtMode && (
        <div className="absolute inset-0 pointer-events-none z-20 bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
      )}
      {isCrtMode && (
        <div className="absolute inset-0 pointer-events-none z-20 opacity-[0.03] animate-pulse bg-[#4af626]" />
      )}

      {/* Terminal Title Bar */}
      <div className={headerClass}>
        <div className="flex items-center gap-2">
          <TerminalSquare className={iconClass} />
          <span className={titleTextClass}>root@sambit-stm32: ~ (UART Serial Link)</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); setIsCrtMode(!isCrtMode); }}
            className={`text-[9px] font-bold px-2 py-0.5 border rounded-none transition-colors ${
              isCrtMode ? "border-[#4af626] text-[#4af626] bg-[#4af626]/10" : "border-[#2a2d35] text-[#a0a5b0] hover:text-white hover:bg-[#2a2d35]"
            }`}
          >
            {isCrtMode ? "CRT: ON" : "CRT: OFF"}
          </button>
          
          <div className="flex gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-none ${isCrtMode ? 'bg-[#1f4d15]' : 'bg-[#2a2d35]'}`} />
            <span className={`w-2.5 h-2.5 rounded-none ${isCrtMode ? 'bg-[#1f4d15]' : 'bg-[#2a2d35]'}`} />
            <span className={`w-2.5 h-2.5 rounded-none animate-ping ${isCrtMode ? 'bg-[#5dfc3a]' : 'bg-[#00f2ff]'}`} />
          </div>
        </div>
      </div>

      {/* Terminal Board Stream */}
      <div 
        ref={scrollRef}
        className={`flex-1 p-5 overflow-y-auto space-y-1.5 leading-relaxed custom-scrollbar cursor-text z-10 transition-colors ${
          isCrtMode ? "bg-[#050b05]" : "bg-[#0c0d10]"
        }`}
      >
        {history.map((line, idx) => {
          let color = isCrtMode ? "text-[#3daf20]" : "text-[#a0a5b0]";
          if (line.type === "input") color = isCrtMode ? "text-[#4af626] font-bold drop-shadow-[0_0_2px_rgba(74,246,38,0.6)]" : "text-[#00f2ff] font-bold";
          if (line.type === "system") color = isCrtMode ? "text-[#2e7d14] italic" : "text-[#636875] italic";
          if (line.type === "error") color = isCrtMode ? "text-[#ff3838] font-bold drop-shadow-[0_0_2px_rgba(255,56,56,0.6)]" : "text-red-400 font-bold";
          if (line.type === "success") color = isCrtMode ? "text-[#4af626] drop-shadow-[0_0_2px_rgba(74,246,38,0.6)]" : "text-[#00f2ff]";
          if (line.type === "header") color = isCrtMode ? "text-[#5dfc3a] font-bold drop-shadow-[0_0_2px_rgba(93,252,58,0.6)]" : "text-white font-bold";

          return (
            <div key={idx} className={`${color} whitespace-pre-wrap`}>
              {line.text}
            </div>
          );
        })}
      </div>

      {/* Terminal Client form Input */}
      <form 
        onSubmit={handleExecute} 
        className={`px-4 py-3 border-t flex items-center gap-2 z-10 transition-colors ${
          isCrtMode ? "bg-[#0a180a] border-[#1f4d15]" : "bg-[#14161c] border-[#2a2d35]"
        }`}
      >
        <span className={`font-bold select-none whitespace-nowrap ${isCrtMode ? 'text-[#4af626] drop-shadow-[0_0_2px_rgba(74,246,38,0.6)]' : 'text-[#00f2ff]'}`}>root@sambit-stm32:~#</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleTabComplete}
          className={`flex-1 bg-transparent border-none outline-none font-mono focus:ring-0 p-0 ${
            isCrtMode ? "text-[#4af626] caret-[#4af626] drop-shadow-[0_0_2px_rgba(74,246,38,0.6)]" : "text-[#00f2ff] caret-[#00f2ff]"
          }`}
          placeholder="Type command ('help' for index, tab to autotab)..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck="false"
        />
        <button 
          type="submit" 
          className={`p-1 rounded-none transition-all cursor-pointer ${
            isCrtMode ? "text-[#4af626] hover:text-[#5dfc3a] hover:bg-[#1f4d15]" : "text-[#00f2ff] hover:text-[#00f2ff]/80 hover:bg-[#14161c]"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
