/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Battery, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium } from "lucide-react";

export const SystemBattery: React.FC = () => {
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [isCharging, setIsCharging] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let dischargeRate = 0.05; // base percentage drop per second
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const speed = Math.abs(currentScrollY - lastScrollY);
      lastScrollY = currentScrollY;
      
      // Drain faster upon quick scrolling if not currently charging
      if (speed > 40 && !isCharging) {
        setBatteryLevel((prev) => Math.max(0, prev - 0.08));
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    
    const timer = setInterval(() => {
      if (!isCharging) {
        setBatteryLevel((prev) => Math.max(0, prev - dischargeRate));
      }
    }, 1000);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearInterval(timer);
    };
  }, [isCharging]);

  const handleCharge = () => {
    if (isCharging || batteryLevel >= 100) return;
    setIsCharging(true);
    const interval = setInterval(() => {
      setBatteryLevel((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsCharging(false);
          return 100;
        }
        return prev + 6;
      });
    }, 200);
  };

  const getBatteryIcon = () => {
    if (isCharging) return <BatteryCharging className="w-4 h-4 text-[#00f2ff] animate-pulse" />;
    if (batteryLevel > 75) return <BatteryFull className="w-4 h-4 text-[#00f2ff]" />;
    if (batteryLevel > 30) return <BatteryMedium className="w-4 h-4 text-[#a0a5b0]" />;
    if (batteryLevel > 0) return <BatteryLow className="w-4 h-4 text-red-500 animate-pulse" />;
    return <Battery className="w-4 h-4 text-[#636875]" />;
  };

  return (
    <div 
      className="flex items-center gap-2 cursor-pointer group"
      onClick={handleCharge}
      title="Click to engage auxiliary power (Recharge)"
    >
      {getBatteryIcon()}
      <div className="flex flex-col gap-0.5">
        <span className="text-[8px] font-mono font-bold text-[#636875] leading-none">SYS_PWR</span>
        <div className="w-16 h-1 bg-[#14161c] border border-[#2a2d35] rounded-none overflow-hidden relative">
          <div 
            className={`h-full transition-all duration-300 ${batteryLevel > 25 ? "bg-[#00f2ff]" : "bg-red-500"}`}
            style={{ width: `${batteryLevel}%` }}
          />
        </div>
      </div>
      <span className="text-[9px] font-mono font-bold text-[#a0a5b0] min-w-[24px]">
        {Math.floor(batteryLevel)}%
      </span>
    </div>
  );
};
