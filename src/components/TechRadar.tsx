import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

export const TechRadar: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 600;
    const height = 600;
    const center = { x: width / 2, y: height / 2 };
    
    // Clear previous SVG content for hot reloads
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", "100%")
      .attr("height", "100%");

    // Dark background for canvas (or transparent, handled by parent)
    
    // Define Rings
    const rings = [
      { name: "Adopt", radius: 100, color: "rgba(0, 242, 255, 0.1)" },
      { name: "Trial", radius: 200, color: "rgba(0, 242, 255, 0.05)" },
      { name: "Assess", radius: 300, color: "rgba(0, 242, 255, 0.02)" }
    ];

    // Data points
    const data = [
      { name: "STM32", phase: "Adopt", angle: 30, distance: 40 },
      { name: "C", phase: "Adopt", angle: 70, distance: 70 },
      { name: "FreeRTOS", phase: "Adopt", angle: 140, distance: 60 },
      { name: "UART/I2C/SPI", phase: "Adopt", angle: 210, distance: 80 },
      { name: "ARM", phase: "Adopt", angle: 300, distance: 50 },
      
      { name: "Embedded Linux", phase: "Trial", angle: 45, distance: 150 },
      { name: "Python", phase: "Trial", angle: 120, distance: 130 },
      { name: "Yocto", phase: "Trial", angle: 260, distance: 170 },
      
      { name: "Edge AI", phase: "Assess", angle: 90, distance: 250 },
      { name: "Rust", phase: "Assess", angle: 200, distance: 240 },
      { name: "Zephyr OS", phase: "Assess", angle: 330, distance: 270 }
    ];

    // Draw rings
    const ringGroup = svg.append("g");
    
    rings.reverse().forEach((ring) => {
      ringGroup.append("circle")
        .attr("cx", center.x)
        .attr("cy", center.y)
        .attr("r", ring.radius)
        .style("fill", ring.color)
        .style("stroke", "rgba(0, 242, 255, 0.3)")
        .style("stroke-width", 1)
        .style("stroke-dasharray", "4,4");
        
      ringGroup.append("text")
        .attr("x", center.x)
        .attr("y", center.y - ring.radius + 15)
        .text(ring.name.toUpperCase())
        .style("fill", "rgba(0, 242, 255, 0.5)")
        .style("font-family", "monospace")
        .style("font-size", "10px")
        .style("text-anchor", "middle")
        .style("pointer-events", "none");
    });

    // Draw axes
    const axisGroup = svg.append("g");
    for (let i = 0; i < 4; i++) {
        const radians = (Math.PI / 2) * i;
        axisGroup.append("line")
            .attr("x1", center.x)
            .attr("y1", center.y)
            .attr("x2", center.x + Math.cos(radians) * 300)
            .attr("y2", center.y + Math.sin(radians) * 300)
            .style("stroke", "rgba(0, 242, 255, 0.2)")
            .style("stroke-width", 1);
    }

    // Blip Group
    const blipGroup = svg.append("g");
    
    const blips = blipGroup.selectAll(".blip")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "blip")
      .attr("transform", (d) => {
        const x = center.x + Math.cos((d.angle * Math.PI) / 180) * d.distance;
        const y = center.y + Math.sin((d.angle * Math.PI) / 180) * d.distance;
        return `translate(${x}, ${y})`;
      })
      .style("opacity", 0); // initial opacity for animation

    // Add dots
    blips.append("circle")
      .attr("r", 6)
      .style("fill", "#00f2ff")
      .style("cursor", "pointer")
      .on("mouseover", function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", 10)
          .style("fill", "#fff");
      })
      .on("mouseout", function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", 6)
          .style("fill", "#00f2ff");
      });

    // Add labels
    blips.append("text")
      .attr("x", 10)
      .attr("y", 3)
      .text((d) => d.name)
      .style("fill", "#a0a5b0")
      .style("font-family", "monospace")
      .style("font-size", "12px")
      .style("pointer-events", "none");

    // Animation
    blips.transition()
      .delay((_d, i) => i * 100)
      .duration(800)
      .style("opacity", 1);
      
    // Radar sweep
    const sweep = svg.append("g")
      .attr("transform", `translate(${center.x}, ${center.y})`);
      
    // Define a wedge using a loaded d3 arc
    const arcGenerator = d3.arc()
        .innerRadius(0)
        .outerRadius(300)
        .startAngle(0)
        .endAngle(Math.PI / 4);

    sweep.append("path")
      .attr("d", arcGenerator as any)
      .style("fill", "url(#radar-gradient)")
      .style("pointer-events", "none");

    // Define gradient
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", "radar-gradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");
      
    gradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "rgba(0, 242, 255, 0)");
      
    gradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "rgba(0, 242, 255, 0.4)");

    let angle = 0;
    d3.timer(() => {
        angle = (angle + 1) % 360;
        sweep.attr("transform", `translate(${center.x}, ${center.y}) rotate(${angle})`);
    });

  }, []);

  return (
    <div className="w-full h-full min-h-[400px] flex items-center justify-center relative overflow-hidden bg-[#0c0d10]">
      <svg ref={svgRef} className="max-w-full max-h-full drop-shadow-[0_0_15px_rgba(0,242,255,0.2)]" />
      
      {/* Target Crosshair */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-1 h-1 bg-white rounded-full 
                      ring-4 ring-[#00f2ff] ring-opacity-50 
                      animate-pulse shadow-[0_0_10px_#00f2ff]">
        </div>
      </div>
    </div>
  );
};
