/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Cpu, ArrowRight, Play, RefreshCw, Eye, Sliders, Database, Zap, Terminal, Activity, Code 
} from "lucide-react";
import { SoundManager } from "../audio";

export const ProjectSimulator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"uart" | "ai">("uart");

  return (
    <div className="w-full bg-[#14161c] border border-[#2a2d35] rounded-none overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)]">
      {/* Header Tabs */}
      <div className="flex border-b border-[#2a2d35] bg-[#0c0d10]">
        <button
          onClick={() => { SoundManager.playClick(); setActiveTab("uart"); }}
          className={`flex-1 px-5 py-4 text-xs font-mono tracking-wider flex items-center justify-center gap-2 border-r border-[#2a2d35] transition-all cursor-pointer ${
            activeTab === "uart" 
              ? "text-[#00f2ff] bg-[#14161c] border-t-2 border-t-[#00f2ff] font-bold" 
              : "text-[#636875] hover:text-[#a0a5b0] hover:bg-[#14161c]/30"
          }`}
        >
          <Cpu className="w-4 h-4 text-[#00f2ff]" />
          [MODULE_01] STM32 USART LOOP
        </button>
        <button
          onClick={() => { SoundManager.playClick(); setActiveTab("ai"); }}
          className={`flex-1 px-5 py-4 text-xs font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "ai" 
              ? "text-[#00f2ff] bg-[#14161c] border-t-2 border-t-[#00f2ff] font-bold" 
              : "text-[#636875] hover:text-[#a0a5b0] hover:bg-[#14161c]/30"
          }`}
        >
          <Eye className="w-4 h-4 text-[#00f2ff]" />
          [MODULE_02] EMBEDDED AI EDGE MATRIX
        </button>
      </div>

      {/* Simulator Interface Panels */}
      <div className="p-6">
        {activeTab === "uart" ? <UartSimulator /> : <AiEdgeSimulator />}
      </div>
    </div>
  );
};

/**
 * 1. UART Master-Slave Interactive Simulation Component
 */
const UartSimulator: React.FC = () => {
  const [command, setCommand] = useState<"temp" | "led" | "ping">("temp");
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [packetProgress, setPacketProgress] = useState(0);
  const [masterRegisters, setMasterRegisters] = useState({ SR: "0x00A0", DR: "0x0000", ODR: "0x0000" });
  const [slaveRegisters, setSlaveRegisters] = useState({ SR: "0x00A0", DR: "0x0000", ODR: "0x0000", Temp: "24°C" });
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "root@sambit-desktop:~# minicom -D /dev/ttyUSB0 -b 115200",
    "[SYS] minicom v2.8 established connection successfully...",
    "[SYS] Port node: MCU_UNIT_STM32_BOARD_A",
    "================================================"
  ]);

  const addLog = (msg: string) => {
    setTerminalLogs((prev) => [...prev.slice(-9), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const getPacketFrame = () => {
    switch(command) {
      case "temp": return ["0x02", "0x54", "0x01", "0x40", "0x96", "0x03"]; 
      case "led": return ["0x02", "0x4C", "0x02", "0x13", "0x01", "0x62", "0x03"]; 
      case "ping": return ["0x02", "0x70", "0x00", "0x72", "0x03"]; 
    }
  };

  const triggerTransfer = () => {
    if (isTransmitting) return;
    SoundManager.playClick();
    setIsTransmitting(true);
    setPacketProgress(0);
    addLog(`Initiating sequence for cmd: ${command.toUpperCase()}`);

    // Master SR register updates
    setMasterRegisters(prev => ({ ...prev, SR: "0x0080" })); 
  };

  useEffect(() => {
    if (!isTransmitting) return;

    if (packetProgress >= 100) {
      setIsTransmitting(false);

      const packets = getPacketFrame();
      const lastByte = packets[packets.length - 1];

      setMasterRegisters({ SR: "0x01E0", DR: lastByte, ODR: "0x0000" });

      if (command === "temp") {
        const randomVal = Math.floor(Math.random() * 5) + 22; 
        setSlaveRegisters({ 
          SR: "0x01E0", 
          DR: "0x002C", 
          ODR: "0x0000", 
          Temp: `${randomVal}°C` 
        });
        addLog(`[MASTER_RX] Received Client Register: ${randomVal}°C successfully (CRC OK)`);
      } else if (command === "led") {
        const ledOn = slaveRegisters.ODR === "0x2000" ? "0x0000" : "0x2000";
        setSlaveRegisters((p) => ({ 
          ...p, 
          SR: "0x01E0", 
          DR: "0x0013", 
          ODR: ledOn 
        }));
        addLog(`[SLAVE_COMMAND] LED Gated output toggled (Set PC13 Pins Register ODR = ${ledOn})`);
      } else {
        setSlaveRegisters((p) => ({ ...p, SR: "0x01F0", DR: "0x0006" })); 
        addLog("[MASTER_RX] Loopback Ping Success. Node Ack feedback validated.");
      }
      return;
    }

    const timer = setTimeout(() => {
      setPacketProgress(p => p + 12);
    }, 120);

    return () => clearTimeout(timer);
  }, [isTransmitting, packetProgress, command, slaveRegisters.ODR]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Controllers */}
        <div className="w-full lg:w-1/3 space-y-4">
          <div className="bg-[#0c0d10] p-4 rounded-none border border-[#2a2d35]">
            <h3 className="text-white font-mono text-xs font-bold mb-3 flex items-center gap-1.5 uppercase">
              <Sliders className="w-3.5 h-3.5 text-[#00f2ff]" />
              Direct Action Registrar
            </h3>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-[#636875] font-mono uppercase font-bold">Select UART Register Command</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  disabled={isTransmitting}
                  onClick={() => { SoundManager.playClick(); setCommand("temp"); }}
                  className={`px-3 py-2 text-left rounded-none text-xs font-mono border transition-all cursor-pointer ${
                    command === "temp" 
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff]" 
                      : "bg-[#14161c] border-[#2a2d35] text-[#a0a5b0] hover:bg-[#14161c]/50"
                  }`}
                >
                  <span className="text-[9px] text-[#636875] block font-bold">[0x54] CMD_VAL</span>
                  Read Thermocouple ADC Value
                </button>
                <button
                  disabled={isTransmitting}
                  onClick={() => { SoundManager.playClick(); setCommand("led"); }}
                  className={`px-3 py-2 text-left rounded-none text-xs font-mono border transition-all cursor-pointer ${
                    command === "led" 
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff]" 
                      : "bg-[#14161c] border-[#2a2d35] text-[#a0a5b0] hover:bg-[#14161c]/50"
                  }`}
                >
                  <span className="text-[9px] text-[#636875] block font-bold">[0x4C] CMD_GPIO</span>
                  Toggle PC13 Status Register ODR
                </button>
                <button
                  disabled={isTransmitting}
                  onClick={() => { SoundManager.playClick(); setCommand("ping"); }}
                  className={`px-3 py-2 text-left rounded-none text-xs font-mono border transition-all cursor-pointer ${
                    command === "ping" 
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff]" 
                      : "bg-[#14161c] border-[#2a2d35] text-[#a0a5b0] hover:bg-[#14161c]/50"
                  }`}
                >
                  <span className="text-[9px] text-[#636875] block font-bold">[0x70] CMD_ECHO</span>
                  Handshake Ping Callback
                </button>
              </div>

              <button
                onClick={triggerTransfer}
                disabled={isTransmitting}
                className="mt-3 w-full py-2.5 border border-[#00f2ff] bg-transparent hover:bg-[#00f2ff] text-[#00f2ff] hover:text-black disabled:border-[#2a2d35] disabled:bg-transparent disabled:text-[#636875] font-mono font-bold text-xs rounded-none transition-all cursor-pointer flex items-center justify-center gap-1.5 uppercase tracking-wider"
              >
                {isTransmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#00f2ff]" />
                    USART TRANSMITTING...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    EXECUTE HARDWARE ROUTINE
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hex Packet visualization */}
          <div className="bg-[#0c0d10] p-4 rounded-none border border-[#2a2d35]">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-[#636875] font-mono uppercase font-bold">Packet Buffer Frame</span>
              <span className="text-[9px] text-[#00f2ff] font-mono border border-[#00f2ff]/30 px-1 py-0.2 rounded-none bg-[#0c0d10]">8N1 Format</span>
            </div>
            <div className="flex flex-wrap gap-1 bg-[#14161c] p-2 rounded-none border border-[#2a2d35]">
              {getPacketFrame().map((hex, i) => (
                <div 
                  key={i} 
                  className={`p-1.5 font-mono text-[10px] rounded-none border text-center flex-1 ${
                    isTransmitting && i * (100 / getPacketFrame().length) <= packetProgress
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] font-bold"
                      : "bg-[#0c0d10] border-[#2a2d35] text-[#636875]"
                  }`}
                >
                  <span className="block text-[8px] text-[#636875] select-none">B{i}</span>
                  {hex}
                </div>
              ))}
            </div>
            <div className="mt-2 text-[9px] text-[#636875] font-mono flex items-center gap-1.5 select-none leading-tight">
              <Zap className="w-3 h-3 text-amber-500" />
              STX (0x02) &bull; CMD &bull; LEN &bull; DATA &bull; CRC &bull; ETX (0x03)
            </div>
          </div>
        </div>

        {/* Visual Board Layout Sim */}
        <div className="w-full lg:w-2/3 bg-[#0c0d10] p-6 rounded-none border border-[#2a2d35] flex flex-col justify-between min-h-[300px]">
          <div className="relative border border-dashed border-[#2a2d35] rounded-none p-5 bg-[#14161c]/30 flex flex-col justify-center items-center h-full">
            {/* Board Nodes Row */}
            <div className="w-full flex flex-col sm:flex-row justify-between items-center relative z-10 gap-6 my-4">
              {/* MCU MASTER */}
              <div className="p-4 bg-[#14161c] rounded-none border border-[#2a2d35] w-full sm:w-36 text-center flex flex-col items-center">
                <Cpu className="w-8 h-8 text-[#00f2ff] mb-1.5" />
                <span className="font-mono text-[10px] text-[#a0a5b0] font-bold block">STM32H753 (TX)</span>
                <span className="text-[8px] text-[#00f2ff] font-mono uppercase bg-[#14161c] border border-[#00f2ff]/30 px-1 py-0.5 rounded-none mt-1">MASTER MCU</span>
                {/* Micro-registers values update */}
                <div className="text-[8px] font-mono text-[#636875] text-left w-full mt-3 border-t border-[#2a2d35] pt-2 space-y-0.5">
                  <div>USART2-&gt;SR: <span className="text-[#a0a5b0]">{masterRegisters.SR}</span></div>
                  <div>USART2-&gt;DR: <span className="text-[#00f2ff]">{masterRegisters.DR}</span></div>
                </div>
              </div>

              {/* SIGNAL CONVEYOR PATHS */}
              <div className="flex-1 w-full px-4 relative flex flex-col gap-4">
                {/* Tx Traces line */}
                <div className="h-0.5 w-full bg-[#2a2d35] relative">
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] text-[#636875] font-mono tracking-widest uppercase font-bold">TX (SERIAL BUS)</span>
                  {isTransmitting && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-1.5 bg-[#00f2ff] rounded-none shadow-[0_0_10px_rgba(0,242,255,1)] animate-pulse"
                      style={{ 
                        left: `${packetProgress}%`,
                        transition: "left 0.12s linear"
                      }}
                    />
                  )}
                </div>

                {/* Rx Traces line */}
                <div className="h-0.5 w-full bg-[#2a2d35] relative">
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] text-[#636875] font-mono tracking-widest uppercase font-bold">RX (SERIAL BUS)</span>
                  {isTransmitting && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-1.5 bg-[#00f2ff] rounded-none shadow-[0_0_10px_rgba(0,242,255,1)] animate-pulse"
                      style={{ 
                        right: `${packetProgress}%`,
                        transition: "right 0.12s linear"
                      }}
                    />
                  )}
                </div>

                {/* Ground line */}
                <div className="h-0.5 w-full bg-zinc-950 border-t border-dotted border-[#2a2d35] relative opacity-40">
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] text-zinc-600 font-mono tracking-widest uppercase font-bold">GND REFERENCE</span>
                </div>
              </div>

              {/* MCU SLAVE */}
              <div className="p-4 bg-[#14161c] rounded-none border border-[#2a2d35] w-full sm:w-36 text-center flex flex-col items-center">
                <Cpu className="w-8 h-8 text-[#00f2ff] mb-1.5" />
                <span className="font-mono text-[10px] text-[#a0a5b0] font-bold block">STM32H753 (RX)</span>
                <span className="text-[8px] text-[#00f2ff] font-mono uppercase bg-[#14161c] border border-[#00f2ff]/30 px-1 py-0.5 rounded-none mt-1">SLAVE NODE</span>
                
                {/* Physical Actuators */}
                <div className="mt-3 flex gap-2 justify-center items-center select-none">
                  {/* PC13 LED Simulated Indicator */}
                  <div className={`w-3 h-3 rounded-none ${slaveRegisters.ODR === "0x2000" ? "bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(245,158,11,1)]" : "bg-[#0c0d10] border border-[#2a2d35]"}`} title="PC13 LED Status" />
                  <span className="text-[8px] text-[#636875] font-mono font-bold">LED PC13</span>

                  <span className="text-[9px] text-[#00f2ff] uppercase font-bold font-mono px-1 py-0.2 bg-[#0c0d10] border border-[#00f2ff]/30">
                    {slaveRegisters.Temp}
                  </span>
                </div>

                <div className="text-[8px] font-mono text-[#636875] text-left w-full mt-3 border-t border-[#2a2d35] pt-2 space-y-0.5">
                  <div>USART2-&gt;SR: <span className="text-[#a0a5b0]">{slaveRegisters.SR}</span></div>
                  <div>USART2-&gt;DR: <span className="text-[#00f2ff]">{slaveRegisters.DR}</span></div>
                </div>
              </div>
            </div>
            
            {/* Logic Analyzer graph mockup overlay */}
            <div className="w-full mt-2 bg-[#14161c] p-2.5 rounded-none border border-[#2a2d35] flex flex-col gap-1.5">
              <span className="font-mono text-[8px] text-[#636875] uppercase tracking-widest block font-bold flex items-center gap-1 select-none">
                <Activity className="w-3 h-3 text-[#00f2ff]" />
                Logic Analyzer Pulse Capture (SALEAE PIN DEV 0)
              </span>
              <div className="h-6 w-full flex items-end gap-0.5 bg-[#0c0d10] p-1 rounded-none overflow-hidden select-none">
                {Array.from({ length: 64 }).map((_, i) => {
                  const stateHigh = isTransmitting 
                    ? (Math.sin(i * 0.4 + packetProgress) > 0)
                    : (i % 8 === 0 || i % 13 === 0);
                  return (
                    <div 
                      key={i} 
                      className={`flex-1 transition-all ${stateHigh ? "h-4 bg-[#00f2ff]" : "h-1 bg-[#2a2d35]"}`} 
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Terminal Shell Panel */}
      <div className="bg-[#0c0d10] p-4 rounded-none border border-[#2a2d35] font-mono text-xs text-[#a0a5b0]">
        <div className="flex justify-between items-center border-b border-[#2a2d35] pb-2 mb-3">
          <span className="text-[#636875] flex items-center gap-1.5 text-[10px] font-bold select-none">
            <Terminal className="w-3.5 h-3.5 text-[#636875]" />
            CONSOLE SERIAL MONITOR (STLINK-V3 DIRECT)
          </span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#00f2ff] animate-ping" />
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
          {terminalLogs.map((log, index) => (
            <div key={index} className="text-[11px] leading-relaxed select-all">
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 2. CPU Face Detection Optimization Sim Component
 */
const AiEdgeSimulator: React.FC = () => {
  const [scale, setScale] = useState<1.1 | 1.3 | 1.5>(1.1);
  const [downsample, setDownsample] = useState<boolean>(true);
  const [histEqualize, setHistEqualize] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [faceX, setFaceX] = useState<number>(120);
  const [faceY, setFaceY] = useState<number>(85);
  const [frameCount, setFrameCount] = useState<number>(0);
  
  const getSimMetrics = () => {
    let latency = 12; 
    let accuracy = 96.5; 

    if (scale === 1.5) {
      latency -= 4; 
      accuracy -= 8.2;
    } else if (scale === 1.3) {
      latency -= 2;
      accuracy -= 2.5;
    }

    if (!downsample) {
      latency *= 3.5; 
    }

    if (!histEqualize) {
      accuracy -= 12.0; 
    }

    const fps = Math.min(60, Math.floor(1000 / latency));

    return {
      latency: latency.toFixed(1),
      accuracy: accuracy.toFixed(1),
      fps: fps,
      bufferSize: downsample ? "112.5 KB" : "450.0 KB",
      scalingLabel: scale === 1.1 ? "1.1x (Fine-Mesh)" : scale === 1.3 ? "1.3x (Balanced)" : "1.5x (Coarse-Step)"
    };
  };

  const metrics = getSimMetrics();

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setFaceX((prev) => {
        const drift = Math.sin(Date.now() * 0.001) * 2;
        const bounded = prev + drift;
        return Math.max(50, Math.min(200, bounded));
      });

      setFaceY((prev) => {
        const drift = Math.cos(Date.now() * 0.0015) * 1.5;
        const bounded = prev + drift;
        return Math.max(40, Math.min(130, bounded));
      });

      setFrameCount(p => p + 1);
    }, 70);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* CV Parameter control sliders */}
        <div className="w-full lg:w-2/5 space-y-4">
          <div className="bg-[#0c0d10] p-4 rounded-none border border-[#2a2d35] space-y-4">
            <h3 className="text-white font-mono text-xs font-bold mb-3 flex items-center gap-1.5 uppercase">
              <Sliders className="w-3.5 h-3.5 text-[#00f2ff]" />
              Algorithm Hyperparameters
            </h3>

            {/* Sliding scale factor */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-[#a0a5b0] font-mono uppercase font-bold">Scale Factor Matrix</span>
                <span className="text-[#00f2ff] font-mono font-bold">{metrics.scalingLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([1.1, 1.3, 1.5] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setScale(s)}
                    className={`py-1.5 rounded-none font-mono text-[10px] border transition-all cursor-pointer ${
                      scale === s 
                        ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] font-bold" 
                        : "bg-[#14161c] border-[#2a2d35] text-[#636875] hover:bg-[#14161c]/50 hover:text-[#a0a5b0]"
                    }`}
                  >
                    {s}x Ratio
                  </button>
                ))}
              </div>
              <span className="text-[9px] text-[#636875] leading-normal block font-mono">
                Lower ratios evaluate more dense window matrices. Highly precise but substantially increases CPU execution clock cycle buffers.
              </span>
            </div>

            {/* Downsampling toggle */}
            <div className="space-y-2 border-t border-[#2a2d35] pt-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-[#a0a5b0] font-mono uppercase font-bold flex flex-col">
                  <span>Downsample Feed (2:1 Grid)</span>
                  <span className="text-[9px] font-normal text-[#636875] text-left normal-case">Reduces pixel scale counts by 4x.</span>
                </label>
                <button
                  onClick={() => setDownsample(prev => !prev)}
                  className={`w-14 h-6 rounded-none px-1 flex items-center border transition-all relative cursor-pointer ${
                    downsample 
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] justify-end" 
                      : "bg-[#14161c] border-[#2a2d35] justify-start"
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-none ${downsample ? "bg-[#00f2ff] shadow-[0_0_8px_rgba(0,242,255,1)]" : "bg-[#2a2d35]"}`} />
                </button>
              </div>
            </div>

            {/* Histogram equalization */}
            <div className="space-y-2 border-t border-[#2a2d35] pt-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-[#a0a5b0] font-mono uppercase font-bold flex flex-col">
                  <span>Ambient Equalization</span>
                  <span className="text-[9px] font-normal text-[#636875] text-left normal-case">Balances lighting contrast.</span>
                </label>
                <button
                  onClick={() => setHistEqualize(prev => !prev)}
                  className={`w-14 h-6 rounded-none px-1 flex items-center border transition-all relative cursor-pointer ${
                    histEqualize 
                      ? "bg-[#00f2ff]/10 border-[#00f2ff] justify-end" 
                      : "bg-[#14161c] border-[#2a2d35] justify-start"
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-none ${histEqualize ? "bg-[#00f2ff] shadow-[0_0_8px_rgba(0,242,255,1)]" : "bg-[#2a2d35]"}`} />
                </button>
              </div>
            </div>

            {/* Play/pause flow */}
            <div className="flex gap-2 justify-between border-t border-[#2a2d35] pt-4">
              <button
                onClick={() => setIsPlaying(p => !p)}
                className="w-full py-1.5 bg-[#14161c] hover:bg-[#2a2d35] rounded-none border border-[#2a2d35] text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer text-[#a0a5b0] transition-colors"
              >
                <Activity className={`w-3.5 h-3.5 text-[#00f2ff] ${isPlaying ? "animate-pulse" : ""}`} />
                {isPlaying ? "HALT LIVE IMAGE STREAM" : "RESUME LIVE STREAMING"}
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Edge Visualizer Frame */}
        <div className="w-full lg:w-3/5 space-y-4">
          <div className="bg-[#0c0d10] border border-[#2a2d35] rounded-none p-5 flex flex-col justify-between h-full">
            {/* The mock camera screen */}
            <div className="relative aspect-video w-full rounded-none bg-[#14161c] border border-[#2a2d35] overflow-hidden flex items-center justify-center">
              {/* Camera Scanning noise vectors */}
              <div className="absolute inset-0 opacity-[0.03] bg-[#00f2ff] pointer-events-none" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
              
              {/* Dynamic Video Element Mock (Draw face box tracking cursor) */}
              <div 
                className="absolute border border-[#00f2ff] border-dashed rounded-none flex flex-col justify-between p-1.5 select-none transition-all duration-75"
                style={{
                  left: `${faceX}px`,
                  top: `${faceY}px`,
                  width: `${downsample ? "50px" : "80px"}`,
                  height: `${downsample ? "50px" : "80px"}`,
                  boxShadow: "0 0 16px rgba(0, 242, 255, 0.25)",
                  backgroundColor: "rgba(0, 242, 255, 0.05)"
                }}
              >
                {/* Crosshairs */}
                <span className="text-[7px] text-[#00f2ff] font-mono font-bold">TARGET: VAL</span>
                <span className="text-[6.5px] text-[#00f2ff]/70 font-mono inline-block font-medium self-end">
                  ({Math.floor(faceX)},{Math.floor(faceY)})
                </span>
                
                {/* Outer bounding corner lines */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#00f2ff]" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#00f2ff]" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#00f2ff]" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#00f2ff]" />
              </div>

              {/* Display equalized histogram status */}
              {histEqualize && (
                <div className="absolute left-3 top-3 text-[8px] font-mono text-[#00f2ff] bg-[#0c0d10] border border-[#00f2ff]/30 px-1.5 py-0.5 rounded-none uppercase select-none pointer-events-none font-bold">
                  HIST_EQUALIZATION Active
                </div>
              )}

              {/* Bounding info label */}
              <div className="absolute right-3 top-3 text-[8px] font-mono text-[#636875] flex items-center gap-1.5 bg-[#0c0d10] px-2 py-0.5 border border-[#2a2d35] rounded-none select-none pointer-events-none">
                <span className="w-1.5 h-1.5 rounded-none bg-[#00f2ff] animate-ping" />
                LIVE_DEV FRAME: {frameCount}
              </div>

              {/* Dynamic Matrix projection coordinate lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-20">
                <line x1="0" y1="0" x2={faceX + 25} y2={faceY + 25} stroke="#00f2ff" strokeWidth="0.8" />
                <line x1="100%" y1="0" x2={faceX + 25} y2={faceY + 25} stroke="#00f2ff" strokeWidth="0.8" />
                <line x1="0" y1="100%" x2={faceX + 25} y2={faceY + 25} stroke="#00f2ff" strokeWidth="0.8" />
              </svg>

              <span className="text-[11px] font-mono text-[#636875] font-bold select-none tracking-widest uppercase">
                RECONSTITUTED VIDEO PIPELINE MATRIX
              </span>
            </div>

            {/* Performance telemetry stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] text-center">
                <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold mb-1">Latency Clock</span>
                <span className="text-xs font-mono font-bold text-[#00f2ff]">{metrics.latency} ms</span>
              </div>
              <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] text-center">
                <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold mb-1">Target Acc</span>
                <span className="text-xs font-mono font-bold text-white">{metrics.accuracy}%</span>
              </div>
              <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] text-center">
                <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold mb-1">Stream Rate</span>
                <span className="text-xs font-mono font-bold text-[#00f2ff]">{metrics.fps} FPS</span>
              </div>
              <div className="p-3 bg-[#14161c] rounded-none border border-[#2a2d35] text-center">
                <span className="text-[8px] text-[#636875] font-mono uppercase block font-bold mb-1">RAM Size</span>
                <span className="text-xs font-mono font-bold text-[#a0a5b0]">{metrics.bufferSize}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded ML optimization code notes */}
      <div className="bg-[#0c0d10] p-4 rounded-none border border-[#2a2d35] flex items-start gap-3">
        <Code className="w-5 h-5 text-[#00f2ff] mt-0.5 flex-shrink-0" />
        <div className="space-y-1">
          <span className="font-mono text-xs text-white font-bold block">Embedded Optimization Insight</span>
          <p className="text-[11px] text-[#636875] leading-relaxed font-mono">
            By enabling 2:1 spatial resolution down-sampling, we decrease pixel manipulation count from 76,800 to 19,200 (a complete <span className="text-[#00f2ff] font-bold">4x computational reduction</span>). This stabilizes edge processing speed on minor ARM Cortex processors below 24ms, conserving critical system registers for downstream physical motors!
          </p>
        </div>
      </div>
    </div>
  );
};
