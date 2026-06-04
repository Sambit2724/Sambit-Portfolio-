/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Cpu } from "lucide-react";

interface ChatbotProps {
  onSkillLinkClick?: (skillName: string) => void;
}

const TARGET_TERMS: Record<string, string> = {
  "stm32": "STM32",
  "uart": "UART / I2C / GPIO",
  "arm": "ARM",
  "c": "C",
  "freertos": "C",
  "linux": "Embedded Linux",
  "firmware": "C",
};

export const Chatbot: React.FC<ChatbotProps> = ({ onSkillLinkClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: "user" | "assistant", text: string}[]>([
    { role: "assistant", text: "ST-LINK V3 connection established. How may I assist your inquiries regarding the system?" }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages(prev => [...prev, { role: "user", text: input }]);
    const query = input.toLowerCase();
    setInput("");

    setTimeout(() => {
      let response = "I am a simulated firmware agent. Check the capabilities section above to review specific module functions!";
      if (query.includes("hardware") || query.includes("mcu")) {
        response = "The main target architecture is ARM Cortex-M arrays, predominantly STM32 series programmed in bare-metal C or FreeRTOS.";
      } else if (query.includes("contact") || query.includes("email")) {
        response = "Connection endpoints are below at the Recruiter Transactions bus, direct pin: sambitmaharana08@gmail.com";
      } else if (query.includes("project") || query.includes("uart")) {
        response = "An interactive Master-Slave UART transmission model is deployed in the emulation sector.";
      } else if (query.includes("experience") || query.includes("internship")) {
        response = "Recent data maps point to an Embedded Linux and firmware engineering role actively engaged across core driver pipelines.";
      }

      setMessages(prev => [...prev, { role: "assistant", text: response }]);
    }, 600);
  };

  const renderMessageText = (msg: { role: string, text: string }) => {
    if (msg.role !== "assistant") return msg.text;

    const regex = new RegExp(`\\b(${Object.keys(TARGET_TERMS).join("|")})\\b`, 'gi');
    const parts = msg.text.split(regex);
    
    return parts.map((part, i) => {
      const lower = part.toLowerCase();
      if (TARGET_TERMS[lower]) {
        return (
          <span 
            key={i} 
            onClick={() => onSkillLinkClick?.(TARGET_TERMS[lower])}
            className="text-[#00f2ff] underline font-bold decoration-[#00f2ff]/50 cursor-pointer hover:bg-[#00f2ff]/10 rounded-sm px-0.5 transition-colors"
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 w-12 h-12 rounded-none bg-[#0c0d10] border ${isOpen ? "border-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.3)]" : "border-[#2a2d35] hover:border-[#00f2ff]/50"} flex items-center justify-center transition-all z-50 cursor-pointer`}
      >
        {isOpen ? <X className="w-5 h-5 text-[#00f2ff]" /> : <MessageSquare className="w-5 h-5 text-[#a0a5b0]" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-[#0c0d10] border border-[#2a2d35] rounded-none flex flex-col shadow-[0_0_30px_rgba(0,0,0,0.8)] z-50 overflow-hidden text-xs font-mono">
          <div className="bg-[#14161c] border-b border-[#2a2d35] p-3 flex items-center gap-2 select-none">
            <Cpu className="w-4 h-4 text-[#00f2ff] animate-pulse" />
            <span className="text-[#a0a5b0] font-bold uppercase tracking-wider">AI_SYS_OVERSEER</span>
          </div>
          
          <div className="flex-1 p-3 overflow-y-auto space-y-4 custom-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col gap-1 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <span className="text-[8px] text-[#636875] font-bold uppercase select-none">
                  {msg.role === "user" ? "GUEST_USER" : "SYS_AGENT"}
                </span>
                <div className={`p-2 border max-w-[85%] ${
                  msg.role === "user" 
                    ? "bg-[#00f2ff]/10 border-[#00f2ff]/30 text-[#00f2ff]" 
                    : "bg-[#14161c] border-[#2a2d35] text-[#a0a5b0]"
                }`}>
                  {renderMessageText(msg)}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="border-t border-[#2a2d35] p-2 bg-[#14161c] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query system..."
              className="flex-1 bg-transparent border-none outline-none text-[#00f2ff] px-2 placeholder:text-[#636875]"
            />
            <button type="submit" className="p-2 bg-[#2a2d35] hover:bg-[#00f2ff]/20 text-[#a0a5b0] hover:text-[#00f2ff] border border-transparent hover:border-[#00f2ff]/50 transition-all cursor-pointer">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
