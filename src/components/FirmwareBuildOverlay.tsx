import React, { useEffect, useState, useRef } from "react";
import { Terminal, Cpu, CheckCircle2 } from "lucide-react";

export const FirmwareBuildOverlay: React.FC<{
  isVisible: boolean;
  onComplete: () => void;
}> = ({ isVisible, onComplete }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const terminalRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  useEffect(() => {
    if (!isVisible) {
      setLogs([]);
      setProgress(0);
      return;
    }

    const buildSequence = [
      "Initializing build environment...",
      "CC src/main.c",
      "CC src/stm32f4xx_hal_msp.c",
      "CC src/stm32f4xx_it.c",
      "CC system_stm32f4xx.c",
      "AS startup_stm32f429xx.s",
      "LD firmware.elf",
      "OBJCOPY firmware.hex",
      "OBJCOPY firmware.bin",
      "Calculating memory usage...",
      "   text\t   data\t    bss\t    dec\t    hex\tfilename",
      "  28456\t    124\t   1536\t  30116\t   75a4\tfirmware.elf",
      "Build completed successfully! ✓"
    ];

    let currentStep = 0;
    let isActive = true;

    const interval = setInterval(() => {
      if (!isActive) return;
      
      if (currentStep < buildSequence.length) {
        setLogs(prev => [...prev, buildSequence[currentStep]]);
        setProgress(Math.floor(((currentStep + 1) / buildSequence.length) * 100));
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          if (isActive) onComplete();
        }, 150);
      }
    }, 25);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0c0d10]/95 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#14161c] border border-[#2a2d35] rounded-none shadow-[0_0_50px_rgba(0,242,255,0.15)] flex flex-col relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-[#2a2d35] bg-[#0c0d10]">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#00f2ff] animate-pulse" />
            <span className="text-xs font-mono text-white font-bold uppercase tracking-widest">
              STM32 Cross-Compiler
            </span>
          </div>
          <span className="text-[10px] text-[#00f2ff] font-mono animate-pulse font-bold">
            [ BUILDING ]
          </span>
        </div>

        {/* Terminal Area */}
        <div ref={terminalRef} className="p-4 h-[250px] bg-[#0c0d10] font-mono text-[10px] text-[#a0a5b0] overflow-y-auto custom-scrollbar flex flex-col gap-1">
          <div className="text-[#00f2ff] mb-2">
            $ make ARCH=arm CROSS_COMPILE=arm-none-eabi- all
          </div>
          {logs.map((log, i) => (
            <div 
              key={i} 
              className={log?.includes?.("completed successfully") ? "text-[#25D366] font-bold mt-2" : log?.includes?.("text") ? "text-[#636875]" : ""}
            >
              <span className="text-white mr-2 opacity-50">[{("00" + i).slice(-2)}]</span>
              {log}
            </div>
          ))}
          {/* Cursor pulse */}
          {progress < 100 && (
            <div className="w-2 h-[12px] bg-[#00f2ff] animate-pulse mt-1" />
          )}
        </div>

        {/* Progress Footer */}
        <div className="p-4 border-t border-[#2a2d35] bg-[#14161c]">
          <div className="flex justify-between items-center mb-2 font-mono text-[10px] font-bold uppercase tracking-wider">
            <span className="text-[#636875] flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5" />
              Build Progress
            </span>
            <span className="text-[#00f2ff]">{progress}%</span>
          </div>
          
          {/* 3D-ish Progress Bar */}
          <div className="h-4 bg-[#0c0d10] border border-[#2a2d35] relative overflow-hidden">
            {/* Base gradient fill */}
            <div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-900 to-[#00f2ff] transition-all duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
            {/* Scanline / Holographic effect */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjEwMCI+PHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iMTAwIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIG1hc2s9IiIvPjwvc3ZnPg==')] opacity-30 mix-blend-overlay pointer-events-none" />
            <div 
              className="absolute inset-0 w-[50px] bg-gradient-to-r from-transparent via-white to-transparent opacity-30 skew-x-[-20deg]"
              style={{
                left: `${progress}%`,
                transform: `translateX(-100%) skewX(-20deg)`,
                transition: 'left 75ms ease-out'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
