/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Cpu, Calendar, MapPin, Briefcase } from "lucide-react";
import { TIMELINE } from "../data";

export const ExperienceTimeline: React.FC = () => {
  return (
    <div className="relative">
      {/* Background timeline circuit trace line */}
      <div className="absolute left-6 md:left-1/2 -translate-x-px top-2 bottom-2 w-0.5 bg-[#2a2d35]" />
      <div className="absolute left-6 md:left-1/2 -translate-x-2 top-2 w-4 h-4 rounded-none border border-[#2a2d35] bg-[#0c0d10] flex items-center justify-center">
        <div className="w-1.5 h-1.5 rounded-none bg-[#00f2ff] animate-ping" />
      </div>

      <div className="space-y-12 relative z-10">
        {/* Render Internship node */}
        {TIMELINE.map((evt, idx) => {
          const isOdd = idx % 2 === 0;
          return (
            <div 
              key={idx} 
              className={`flex flex-col md:flex-row items-stretch ${
                isOdd ? "md:flex-row-reverse" : ""
              }`}
            >
              {/* Left Spacer or Content */}
              <div className="w-full md:w-1/2 flex justify-end text-right px-0 md:px-8">
                {isOdd ? (
                  <div className="w-full text-left md:text-right space-y-2 bg-[#14161c] p-5 rounded-none border border-[#2a2d35] hover:border-[#00f2ff]/30 transition-all shadow-inner select-none">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00f2ff] bg-[#0c0d10] border border-[#00f2ff]/30 px-2.5 py-1 rounded-none">
                      <Calendar className="w-3.5 h-3.5" />
                      {evt.year} INTERNSHIP RECORD
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight uppercase">{evt.role}</h3>
                    <div className="text-sm font-semibold text-[#a0a5b0] flex items-center justify-start md:justify-end gap-1.5">
                      <Briefcase className="w-4 h-4 text-[#636875]" />
                      {evt.company}
                    </div>
                    <div className="text-xs text-[#636875] flex items-center justify-start md:justify-end gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {evt.location}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Central Junction */}
              <div className="relative flex items-center justify-start md:justify-center my-4 md:my-0">
                <div className="absolute left-6 md:left-auto w-10 h-0.5 bg-[#2a2d35] md:hidden" />
                <div className="w-12 h-12 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:border-[#00f2ff] transition-all z-25">
                  <Cpu className="w-5 h-5 text-[#00f2ff] animate-pulse" />
                </div>
              </div>

              {/* Right Spacer or Content */}
              <div className="w-full md:w-1/2 px-0 md:px-8 flex justify-start text-left">
                {isOdd ? (
                  <div className="space-y-4 py-4 md:py-2">
                    <p className="text-sm text-[#a0a5b0] leading-relaxed font-sans">{evt.description}</p>
                    <ul className="space-y-2.5">
                      {evt.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="text-xs text-[#636875] flex items-start gap-2.5 font-mono">
                          <span className="w-1.5 h-1.5 rounded-none bg-[#00f2ff] mt-1.5 flex-shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="w-full text-left space-y-2 bg-[#14161c] p-5 rounded-none border border-[#2a2d35] hover:border-[#00f2ff]/30 transition-all shadow-inner select-none">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00f2ff] bg-[#0c0d10] border border-[#00f2ff]/30 px-2.5 py-1 rounded-none">
                      <Calendar className="w-3.5 h-3.5" />
                      {evt.year} INTERNSHIP RECORD
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight uppercase">{evt.role}</h3>
                    <div className="text-sm font-semibold text-[#a0a5b0] flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-[#636875]" />
                      {evt.company}
                    </div>
                    <div className="text-xs text-[#636875] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {evt.location}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Academic Entry */}
        <div className="flex flex-col md:flex-row items-stretch">
          <div className="w-full md:w-1/2 flex justify-end text-left md:text-right px-0 md:px-8">
            <div className="space-y-3 py-4 md:py-2">
              <p className="text-sm text-[#a0a5b0] leading-relaxed font-sans">
                Acquired comprehensive engineering fundamentals encompassing semiconductor devices, signal filter modulations, microprocessor instructions (ARM architecture), serial integrations, and automatic control systems.
              </p>
              <div className="flex flex-wrap gap-1.5 justify-start md:justify-end">
                {["Electronics", "Telecommunications", "Verilog", "Microchips", "Calculus"].map((tag) => (
                  <span key={tag} className="text-[10px] font-mono bg-[#14161c] text-[#636875] px-2 py-0.5 rounded-none border border-[#2a2d35] font-bold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-start md:justify-center my-4 md:my-0">
            <div className="absolute left-6 md:left-auto w-10 h-0.5 bg-[#2a2d35] md:hidden" />
            <div className="w-12 h-12 rounded-none bg-[#14161c] border border-[#2a2d35] flex items-center justify-center shadow-lg hover:border-[#00f2ff] transition-all z-25">
              <span className="font-mono text-xs text-[#a0a5b0] font-bold">B.T</span>
            </div>
          </div>

          <div className="w-full md:w-1/2 px-0 md:px-8 flex justify-start text-left">
            <div className="w-full text-left space-y-2 bg-[#14161c] p-5 rounded-none border border-[#2a2d35] hover:border-[#2a2d35] transition-all shadow-inner select-none">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#636875] bg-[#0c0d10] border border-[#2a2d35] px-2.5 py-1 rounded-none">
                <Calendar className="w-3.5 h-3.5" />
                Graduation Base
              </span>
              <h3 className="text-base font-bold text-white tracking-tight uppercase">Electronics & Telecommunications Eng.</h3>
              <div className="text-xs text-[#a0a5b0] font-medium">B.Tech Degree &bull; University curriculum</div>
              <div className="text-[10px] text-[#636875] font-mono font-bold leading-relaxed">Focusing on Low-level micro-architectures & Signal Protocols</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
