import React, { useEffect, useState } from "react";
import { Activity, Cpu, Database, Thermometer } from "lucide-react";

interface DataPoint {
  time: number;
  value: number;
}

export const StressMonitor: React.FC = () => {
  const [cpuData, setCpuData] = useState<DataPoint[]>([]);
  const [ramData, setRamData] = useState<DataPoint[]>([]);
  const [tempData, setTempData] = useState<DataPoint[]>([]);

  useEffect(() => {
    // Generate initial flat-ish data
    const initialCpu = Array.from({ length: 40 }, (_, i) => ({ time: i, value: 10 + Math.random() * 5 }));
    const initialRam = Array.from({ length: 40 }, (_, i) => ({ time: i, value: 40 + Math.random() * 2 }));
    const initialTemp = Array.from({ length: 40 }, (_, i) => ({ time: i, value: 35 + Math.random() * 1 }));

    setCpuData(initialCpu);
    setRamData(initialRam);
    setTempData(initialTemp);

    let counter = 40;

    const intervalId = setInterval(() => {
      setCpuData((prev) => {
        const lastVal = prev[prev.length - 1].value;
        let nextVal = lastVal + (Math.random() - 0.5) * 20;
        // occasional spike
        if (Math.random() > 0.95) nextVal += 40;
        nextVal = Math.max(0, Math.min(100, nextVal));
        return [...prev.slice(1), { time: counter, value: nextVal }];
      });

      setRamData((prev) => {
        const lastVal = prev[prev.length - 1].value;
        let nextVal = lastVal + (Math.random() - 0.5) * 5;
        nextVal = Math.max(20, Math.min(90, nextVal));
        return [...prev.slice(1), { time: counter, value: nextVal }];
      });

      setTempData((prev) => {
        const lastVal = prev[prev.length - 1].value;
        let nextVal = lastVal + (Math.random() - 0.5) * 2;
        // slightly track CPU
        setCpuData(currCpu => {
            const cpuLatest = currCpu[currCpu.length - 1]?.value || 0;
            if (cpuLatest > 70) nextVal += 1;
            return currCpu;
        })
        nextVal = Math.max(30, Math.min(95, nextVal));
        return [...prev.slice(1), { time: counter, value: nextVal }];
      });

      counter++;
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const renderGraph = (data: DataPoint[], color: string, isPercent = true) => {
    // Simple SVG sparkline
    const minX = data[0]?.time || 0;
    const maxX = data[data.length - 1]?.time || 100;
    
    // Values are 0-100 (for CPU/RAM) or 30-100 (for Temp)
    const normalizedData = data.map((d) => {
      const x = ((d.time - minX) / (maxX - minX)) * 200; // SVG width 200
      let y = 0;
      if (isPercent) {
          y = 40 - (d.value / 100) * 40; // SVG height 40, inverted Y
      } else {
          // Temp bounded 30 to 100 roughly
          y = 40 - ((d.value - 30) / 70) * 40;
      }
      return `${x},${y}`;
    });

    const polygonPoints = `0,40 ${normalizedData.join(" ")} 200,40`;

    return (
      <div className="h-10 w-full relative group">
         <svg className="w-full h-full" viewBox="0 0 200 40" preserveAspectRatio="none">
            {/* Fill */}
            <polygon points={polygonPoints} fill={color} className="opacity-10" />
            {/* Line */}
            <polyline points={normalizedData.join(" ")} fill="none" stroke={color} strokeWidth="1.5" />
         </svg>
         {/* Value Overlay */}
         <div className="absolute right-0 top-0 bottom-0 flex items-center justify-end px-2 pointer-events-none">
            <span className="text-[10px] font-mono font-bold" style={{ color }}>
                {data[data.length - 1]?.value.toFixed(1)}{isPercent ? "%" : "°C"}
            </span>
         </div>
      </div>
    );
  };

  return (
    <div className="bg-[#14161c] border border-[#2a2d35] rounded-none p-4 flex flex-col gap-4 h-full shadow-[0_0_20px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-2 border-b border-[#2a2d35] pb-2">
        <Activity className="w-4 h-4 text-[#00f2ff] animate-pulse" />
        <h3 className="font-mono text-[10px] font-bold text-white tracking-widest uppercase">
          Hardware Stress Monitor
        </h3>
      </div>

      <div className="space-y-4">
        {/* CPU */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#a0a5b0] font-mono uppercase tracking-wider">
            <Cpu className="w-3 h-3 text-[#00f2ff]" />
             <span>CPU Load (STM32 Core)</span>
          </div>
          <div className="border border-[#2a2d35] bg-[#0c0d10]">
              {renderGraph(cpuData, "#00f2ff")}
          </div>
        </div>

        {/* RAM */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#a0a5b0] font-mono uppercase tracking-wider">
            <Database className="w-3 h-3 text-[#5dfc3a]" />
             <span>RAM Allocation (SRAM)</span>
          </div>
          <div className="border border-[#2a2d35] bg-[#0c0d10]">
              {renderGraph(ramData, "#5dfc3a")}
          </div>
        </div>

        {/* Temp */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#a0a5b0] font-mono uppercase tracking-wider">
            <Thermometer className="w-3 h-3 text-[#ff3838]" />
             <span>Thermal Sensors (Die Temp)</span>
          </div>
          <div className="border border-[#2a2d35] bg-[#0c0d10]">
              {renderGraph(tempData, "#ff3838", false)}
          </div>
        </div>
      </div>
    </div>
  );
};
