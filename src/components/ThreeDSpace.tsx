/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Skill } from "../types";
import { SKILLS } from "../data";
import { SoundManager } from "../audio";

// Type definitions for internal 3D math coordinates
interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  label?: string;
  skill?: Skill;
}

// Helper: 3D Rotations
function rotateX(p: Point3D, angle: number): Point3D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x,
    y: p.y * cos - p.z * sin,
    z: p.y * sin + p.z * cos
  };
}

function rotateY(p: Point3D, angle: number): Point3D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos - p.z * sin,
    y: p.y,
    z: p.x * sin + p.z * cos
  };
}

function rotateZ(p: Point3D, angle: number): Point3D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos - p.y * sin,
    y: p.x * sin + p.y * cos,
    z: p.z
  };
}

/**
 * 1. ThreeDMCU: Rotating Interactive Embedded STM32 Core wireframe
 */
export const ThreeDMCU: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef({ x: 0.4, y: 0.6 });
  const mouseRef = useRef({ x: 0, y: 0, isDown: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    // Handle high-density screens
    const handleResize = () => {
      if (!containerRef.current || !canvas) return;
      const rect = containerRef.current.getBoundingClientRect();
      width = rect.width;
      height = rect.height || 350;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    handleResize();

    // Generate STM32 geometry (isometric chip model)
    // Core silicon block (Square with depth)
    const chipSize = 1.0;
    const chipThickness = 0.08;
    const vertices: Point3D[] = [];

    // Top block vertices (-size to +size)
    const half = chipSize / 2;
    const dy = chipThickness / 2;
    // Layer 1 (Top)
    vertices.push({ x: -half, y: -dy, z: -half }); // 0
    vertices.push({ x: half, y: -dy, z: -half });  // 1
    vertices.push({ x: half, y: -dy, z: half });   // 2
    vertices.push({ x: -half, y: -dy, z: half });  // 3
    // Layer 2 (Bottom)
    vertices.push({ x: -half, y: dy, z: -half });  // 4
    vertices.push({ x: half, y: dy, z: -half });   // 5
    vertices.push({ x: half, y: dy, z: half });    // 6
    vertices.push({ x: -half, y: dy, z: half });   // 7

    // MCU markings / labels positions
    const labelPos: Point3D = { x: 0, y: -dy - 0.01, z: 0 };

    // Generate metal pins along the four edges
    const pins: Point3D[][] = [];
    const pinsCountPerEdge = 8;
    const pinLength = 0.15;

    // Left and Right edges (x lines)
    for (let i = 0; i < pinsCountPerEdge; i++) {
      const offset = -half + (chipSize / (pinsCountPerEdge - 1)) * i;
      // Left edge pin: start inside, protrude out in negative Z
      pins.push([
        { x: offset, y: 0, z: -half },
        { x: offset, y: 0.05, z: -half - pinLength }
      ]);
      // Right edge pin: start inside, protrude out in positive Z
      pins.push([
        { x: offset, y: 0, z: half },
        { x: offset, y: 0.05, z: half + pinLength }
      ]);
      // Front pin (+x)
      pins.push([
        { x: half, y: 0, z: offset },
        { x: half + pinLength, y: 0.05, z: offset }
      ]);
      // Back pin (-x)
      pins.push([
        { x: -half, y: 0, z: offset },
        { x: -half - pinLength, y: 0.05, z: offset }
      ]);
    }

    // Trace vectors (circuit board traces flowing off the microcontroller)
    const circuitTraces: { points: Point3D[]; speed: number; offset: number }[] = [];
    for (let c = 0; c < 12; c++) {
      const angle = (c / 12) * Math.PI * 2;
      const radiusStart = half + pinLength + 0.1;
      const radiusMid = radiusStart + 0.5 + Math.random() * 0.4;
      const radiusEnd = radiusMid + 0.6 + Math.random() * 0.5;
      const angleOffset = (Math.random() - 0.5) * 0.4;

      circuitTraces.push({
        points: [
          { x: Math.cos(angle) * radiusStart, y: 0.1, z: Math.sin(angle) * radiusStart },
          { x: Math.cos(angle) * radiusMid, y: 0.1, z: Math.sin(angle + angleOffset) * radiusMid },
          { x: Math.cos(angle) * radiusMid, y: 0.5, z: Math.sin(angle + angleOffset) * radiusMid },
          { x: Math.cos(angle) * radiusEnd, y: 0.6, z: Math.sin(angle + angleOffset * 2) * radiusEnd }
        ],
        speed: 0.005 + Math.random() * 0.01,
        offset: Math.random()
      });
    }

    let speedY = 0.004;
    let speedX = 0.0019;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Apply auto rotation + drag inertia
      if (!mouseRef.current.isDown) {
        rotationRef.current.y += speedY;
        rotationRef.current.x += speedX;
        // Keep within bounds
        if (rotationRef.current.x > Math.PI / 3) speedX = -Math.abs(speedX);
        if (rotationRef.current.x < -Math.PI / 3) speedX = Math.abs(speedX);
      }

      // Mix in a subtle parallax based on scroll position
      const scrollY = window.scrollY || 0;
      const rx = rotationRef.current.x + (scrollY * 0.0015);
      const ry = rotationRef.current.y + (scrollY * 0.0025);

      const scale = Math.min(width, height) * 0.35;
      const cx = width / 2;
      const cy = height / 2;

      // 3D perspective settings
      const fovAddress = 3.5;

      const projectPoint = (p: Point3D): { x: number; y: number; z: number; px: number; py: number } => {
        // Rotate
        let rotated = rotateY(p, ry);
        rotated = rotateX(rotated, rx);
        
        // Add perspective projection
        const perspective = fovAddress / (fovAddress + rotated.z);
        return {
          ...rotated,
          px: cx + rotated.x * scale * perspective,
          py: cy + rotated.y * scale * perspective
        };
      };

      // Draw Grid ground in perspective
      ctx.strokeStyle = "rgba(0, 242, 255, 0.04)"; // very faint cyber cyan
      ctx.lineWidth = 1;
      const gridCount = 9;
      const gridSpacing = 0.6;
      for (let i = -gridCount; i <= gridCount; i++) {
        // Z-aligned lines
        const zStart = projectPoint({ x: i * gridSpacing, y: 0.4, z: -gridCount * gridSpacing });
        const zEnd = projectPoint({ x: i * gridSpacing, y: 0.4, z: gridCount * gridSpacing });
        ctx.beginPath();
        ctx.moveTo(zStart.px, zStart.py);
        ctx.lineTo(zEnd.px, zEnd.py);
        ctx.stroke();

        // X-aligned lines
        const xStart = projectPoint({ x: -gridCount * gridSpacing, y: 0.4, z: i * gridSpacing });
        const xEnd = projectPoint({ x: gridCount * gridSpacing, y: 0.4, z: i * gridSpacing });
        ctx.beginPath();
        ctx.moveTo(xStart.px, xStart.py);
        ctx.lineTo(xEnd.px, xEnd.py);
        ctx.stroke();
      }

      // Draw Circuit traces running along board
      circuitTraces.forEach((trace) => {
        ctx.strokeStyle = "rgba(0, 242, 255, 0.16)"; // Cyber cyan traces
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let first = projectPoint(trace.points[0]);
        ctx.moveTo(first.px, first.py);

        for (let idx = 1; idx < trace.points.length; idx++) {
          const pt = projectPoint(trace.points[idx]);
          ctx.lineTo(pt.px, pt.py);
        }
        ctx.stroke();

        // Draw traveling logical packet electron along the trace
        trace.offset += trace.speed;
        if (trace.offset > 1.0) trace.offset = 0;

        // Linear interpolation for packet location
        const numSegments = trace.points.length - 1;
        const scaledOffset = trace.offset * numSegments;
        const currentSegment = Math.floor(scaledOffset);
        const segmentProgress = scaledOffset - currentSegment;

        if (currentSegment < numSegments) {
          const p1 = trace.points[currentSegment];
          const p2 = trace.points[currentSegment + 1];
          const interpLoc: Point3D = {
            x: p1.x + (p2.x - p1.x) * segmentProgress,
            y: p1.y + (p2.y - p1.y) * segmentProgress,
            z: p1.z + (p2.z - p1.z) * segmentProgress
          };
          const projPacket = projectPoint(interpLoc);

          // Glowing node particle
          ctx.fillStyle = "#00f2ff"; // Cyber Cyan
          ctx.shadowColor = "#00f2ff";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(projPacket.px, projPacket.py, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      });

      // Project chip vertices
      const projV = vertices.map(projectPoint);

      // Draw Chip Body Surfaces - sorted by depth to draw back to front
      const facesIndex = [
        [0, 1, 2, 3, "rgba(20, 22, 28, 0.9)", "#00f2ff"], // Top label face (cyber cyan border)
        [4, 5, 6, 7, "rgba(12, 13, 16, 0.95)", "rgba(0, 242, 255, 0.15)"],  // Bottom face
        [0, 1, 5, 4, "rgba(20, 22, 28, 0.85)", "rgba(0, 242, 255, 0.2)"],  // Side faces
        [1, 2, 6, 5, "rgba(20, 22, 28, 0.85)", "rgba(0, 242, 255, 0.2)"],
        [2, 3, 7, 6, "rgba(20, 22, 28, 0.85)", "rgba(0, 242, 255, 0.2)"],
        [3, 0, 4, 7, "rgba(20, 22, 28, 0.85)", "rgba(0, 242, 255, 0.2)"]
      ];


      // Quick depth calculation (average depth of surface vertices)
      const calculatedFaces = facesIndex.map(([i0, i1, i2, i3, fill, stroke]) => {
        const d = (projV[i0 as number].z + projV[i1 as number].z + projV[i2 as number].z + projV[i3 as number].z) / 4;
        return { indices: [i0, i1, i2, i3], fill, stroke, depth: d };
      });

      // Sort: Draw back faces first (deepest positive Z)
      calculatedFaces.sort((a, b) => b.depth - a.depth);

      calculatedFaces.forEach((face) => {
        ctx.fillStyle = face.fill as string;
        ctx.strokeStyle = face.stroke as string;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(projV[face.indices[0] as number].px, projV[face.indices[0] as number].py);
        for (let x = 1; x < 4; x++) {
          ctx.lineTo(projV[face.indices[x] as number].px, projV[face.indices[x] as number].py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Draw Metal Pins
      ctx.strokeStyle = "rgba(156, 163, 175, 0.7)"; // Silver pins
      ctx.lineWidth = 1.2;
      pins.forEach((pinPoints) => {
        const start = projectPoint(pinPoints[0]);
        const end = projectPoint(pinPoints[1]);
        
        ctx.beginPath();
        ctx.moveTo(start.px, start.py);
        ctx.lineTo(end.px, end.py);
        ctx.stroke();

        // Pin metal tips golden/amber accents
        ctx.fillStyle = "rgba(245, 158, 11, 0.7)";
        ctx.beginPath();
        ctx.arc(end.px, end.py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw "STM32F4" labels on the top face
      const labelProj = projectPoint(labelPos);
      ctx.fillStyle = "#00f2ff"; // Vibrant cyber cyan
      ctx.font = `bold ${Math.max(10, scale * 0.12)}px font-mono, "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      // Compute correct text rotation & slant (based on perspective angle)
      ctx.save();
      ctx.translate(labelProj.px, labelProj.py);
      // Small perspective slant/shear based on rotation values
      ctx.transform(1, (rx * 0.2), -(ry * 0.1), 1, 0, 0);
      ctx.fillText("STM32H753", 0, -2);
      ctx.font = `${Math.max(6, scale * 0.08)}px font-mono, "JetBrains Mono", monospace`;
      ctx.fillStyle = "rgba(0, 242, 255, 0.85)"; // Brighter cyan subtext
      ctx.fillText("ARM Cortex-M7", 0, 10);
      ctx.restore();

      // Mini glowing debug LEDs flashing on the chip top
      const ledLocations: Point3D[] = [
        { x: -0.3, y: -dy - 0.011, z: -0.35 }, // PWR LED (Green)
        { x: -0.15, y: -dy - 0.011, z: -0.35 }, // TX LED (Orange)
        { x: 0, y: -dy - 0.011, z: -0.35 }  // RX LED (Cyan)
      ];

      ledLocations.forEach((ledLoc, idx) => {
        const ledProj = projectPoint(ledLoc);
        let color = "#00f2ff";
        let shouldGlow = true;

        if (idx === 1) { // TX
          color = "#f59e0b";
          shouldGlow = Math.sin(Date.now() * 0.015) > 0.2;
        } else if (idx === 2) { // RX
          color = "#00f2ff";
          shouldGlow = Math.cos(Date.now() * 0.008) > -0.3;
        } else { // PWR always solid
          color = "#10b981";
          shouldGlow = true;
        }

        if (shouldGlow) {
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(ledProj.px, ledProj.py, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = "rgba(75, 85, 99, 0.6)"; // dark gray off state
          ctx.beginPath();
          ctx.arc(ledProj.px, ledProj.py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Mouse interactive handlers for tactile rotation pivots
    const onMouseDown = (e: MouseEvent) => {
      mouseRef.current.isDown = true;
      mouseRef.current.lastX = e.clientX;
      mouseRef.current.lastY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      // Small parallax hover offset when mouse sits inside canvas container
      if (!mouseRef.current.isDown) {
        const rect = canvas.getBoundingClientRect();
        const rawX = e.clientX - rect.left - width / 2;
        const rawY = e.clientY - rect.top - height / 2;
        rotationRef.current.y = 0.6 + (rawX / width) * 0.3;
        rotationRef.current.x = 0.4 + (rawY / height) * 0.2;
        return;
      }

      const deltaX = e.clientX - mouseRef.current.lastX;
      const deltaY = e.clientY - mouseRef.current.lastY;

      rotationRef.current.y += deltaX * 0.01;
      rotationRef.current.x += deltaY * 0.01;

      // Limit pitch rotation to avoid gimbal flip
      rotationRef.current.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotationRef.current.x));

      mouseRef.current.lastX = e.clientX;
      mouseRef.current.lastY = e.clientY;
    };

    const onMouseUpOrLeave = () => {
      mouseRef.current.isDown = false;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUpOrLeave);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUpOrLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-grab active:cursor-grabbing flex items-center justify-center">
      <canvas ref={canvasRef} />
      <div className="absolute right-3 bottom-3 text-[10px] text-zinc-500 font-mono tracking-wider flex items-center gap-1 select-none pointer-events-none bg-zinc-950/45 px-2 py-1 rounded border border-zinc-900">
        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        INTERACTIVE 3D COMPILER CORE
      </div>
    </div>
  );
};

/**
 * 2. ThreeDSkillsGalaxy: Beautiful 3D Orbiting Sphere of Skill Nodes
 */
interface SkillsGalaxyProps {
  onSelectSkill: (skill: Skill) => void;
  activeSkillName?: string;
}

export const ThreeDSkillsGalaxy: React.FC<SkillsGalaxyProps> = ({ onSelectSkill, activeSkillName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef({ x: 0.2, y: 0.3 });
  const mouseRef = useRef({ x: 0, y: 0, isDown: false, lastX: 0, lastY: 0 });
  const hoveredIndexRef = useRef<number | null>(null);

  // Keep a state tracking nodes to support mouse-click checking on Canvas
  const projectedNodesRef = useRef<ProjectedPoint[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      if (!containerRef.current || !canvas) return;
      const rect = containerRef.current.getBoundingClientRect();
      width = rect.width;
      height = rect.height || 400;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    handleResize();

    // Map skills uniformly around an imaginary 3D Sphere (Fibonacci Lattice algorithm)
    const count = SKILLS.length;
    const sphereRadius = 1.2;
    const nodePositions: { pos: Point3D; skill: Skill }[] = [];

    const offsetPh = 2 / count;
    const increment = Math.PI * (3 - Math.sqrt(5)); // Golden angle

    for (let i = 0; i < count; i++) {
      const y = i * offsetPh - 1 + offsetPh / 2;
      const radius = Math.sqrt(1 - y * y);
      const phi = ((i + 1) % count) * increment;

      const x = Math.cos(phi) * radius;
      const z = Math.sin(phi) * radius;

      nodePositions.push({
        pos: { x: x * sphereRadius, y: y * sphereRadius, z: z * sphereRadius },
        skill: SKILLS[i]
      });
    }

    let dragVelocityY = 0.003;
    let dragVelocityX = 0.001;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Decaying velocity for rotation
      if (!mouseRef.current.isDown) {
        rotationRef.current.y += dragVelocityY;
        rotationRef.current.x += dragVelocityX;
        // Friction dampening to return to slowly spinning base
        dragVelocityY = dragVelocityY * 0.98 + 0.002 * 0.02;
        dragVelocityX = dragVelocityX * 0.98 + 0.0006 * 0.02;
      }

      const rx = rotationRef.current.x;
      const ry = rotationRef.current.y;

      const scale = Math.min(width, height) * 0.32;
      const cx = width / 2;
      const cy = height / 2;

      // Camera focal
      const fovAddress = 3.0;

      // Project all nodes
      const projected: ProjectedPoint[] = nodePositions.map(({ pos, skill }) => {
        let rotated = rotateY(pos, ry);
        rotated = rotateX(rotated, rx);

        const perspective = fovAddress / (fovAddress + rotated.z);
        return {
          x: cx + rotated.x * scale * perspective,
          y: cy + rotated.y * scale * perspective,
          depth: perspective,
          label: skill.name,
          skill
        };
      });

      // Maintain dynamic local copy to handle click detection
      projectedNodesRef.current = projected;

      // 1. Draw glowing background stellar core (holographic central matrix)
      const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, scale * 0.9);
      grad.addColorStop(0, "rgba(0, 242, 255, 0.08)"); // soft cyan center
      grad.addColorStop(0.5, "rgba(0, 242, 255, 0.02)"); // cyan cloud
      grad.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Outer atmosphere circuit orbits
      ctx.strokeStyle = "rgba(0, 242, 255, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(0, 242, 255, 0.03)";
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.3, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Draw connections/traces between close orbiting nodes (Interstellar grid mesh)
      ctx.lineWidth = 0.8;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const ptA = projected[i];
          const ptB = projected[j];

          // Euclidean distance in 3D node space
          const posA = nodePositions[i].pos;
          const posB = nodePositions[j].pos;
          const dx = posA.x - posB.x;
          const dy = posA.y - posB.y;
          const dz = posA.z - posB.z;
          const dist3D = Math.sqrt(dx * dx + dy * dy + dz * dz);

          // Connect nodes if they are within a specific radial distance
          if (dist3D < 1.45) {
            // Blended transparency based on depth
            const avgDepth = (ptA.depth + ptB.depth) / 2;
            const alpha = Math.max(0.01, (avgDepth - 0.5) * 0.25);
            ctx.strokeStyle = `rgba(0, 242, 255, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);
            ctx.stroke();
          }
        }
      }

      // 3. Draw Nodes (Sort nodes back to front, so front labels print cleanly over back items)
      const sortedProjected = [...projected].map((node, originalIndex) => ({ node, idx: originalIndex }));
      sortedProjected.sort((a, b) => a.node.depth - b.node.depth);

      sortedProjected.forEach(({ node, idx }) => {
        const isHovered = hoveredIndexRef.current === idx;
        const isActive = activeSkillName === node.skill?.name;

        // Visual scalar sizes based on depth and interactive states
        const sSize = Math.max(2, (node.depth * 8) + (isHovered ? 4 : 0) + (isActive ? 6 : 0));
        const nodeAlpha = Math.max(0.25, (node.depth - 0.4) * 1.6);

        // Core dot color
        let glowColor = "#00f2ff"; // Custom Cyan default
        let textColor = "rgba(224, 242, 254, 0.9)"; // Light slate

        if (node.skill?.category === "Languages") {
          glowColor = "#00f2ff"; // Blue-cyan
        } else if (node.skill?.category === "Embedded STM32") {
          glowColor = "#ffffff"; // Industrial white
        } else if (node.skill?.category === "Protocols") {
          glowColor = "#f59e0b"; // Warning Orange/Amber
        } else if (node.skill?.category === "AI/ML") {
          glowColor = "#a0a5b0"; // Muted Specialist Grey
        } else {
          glowColor = "#00f2ff"; // Default cyan
        }

        // Draw node aura/ring active
        if (isActive || isHovered) {
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(node.x, node.y, sSize * 2.0, 0, Math.PI * 2);
          ctx.stroke();

          // Subdued glowing shadow block
          ctx.fillStyle = "rgba(0, 242, 255, 0.15)";
          ctx.beginPath();
          ctx.arc(node.x, node.y, sSize * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }

        // Main colored point
        ctx.fillStyle = glowColor;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = isHovered || isActive ? 10 : 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, sSize * 0.75, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow

        // Render Skill Text Label next to node
        ctx.fillStyle = isHovered || isActive ? "#ffffff" : `rgba(160, 165, 176, ${nodeAlpha * 0.85})`;
        ctx.font = `${isHovered ? "bold" : "normal"} ${Math.max(9, (node.depth * 9) + (isHovered || isActive ? 2 : 0))}px font-sans, system-ui, sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        const labelOffset = sSize + 4;
        ctx.fillText(node.label || "", node.x + labelOffset, node.y);

        // Category Tag under index on active/hover
        if (isHovered && node.skill) {
          ctx.fillStyle = "rgba(0, 242, 255, 0.85)";
          ctx.font = '9px "JetBrains Mono", font-mono, monospace';
          ctx.fillText(`[${node.skill.category.toUpperCase()}]`, node.x + labelOffset, node.y + 13);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Mouse interactive nodes drag and coordinates tracking
    const onMouseDown = (e: MouseEvent) => {
      mouseRef.current.isDown = true;
      mouseRef.current.lastX = e.clientX;
      mouseRef.current.lastY = e.clientY;
    };

    const getMouseProjDistance = (clientX: number, clientY: number, node: ProjectedPoint): number => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;
      const dx = mouseX - node.x;
      const dy = mouseY - node.y;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mX = e.clientX - rect.left;
      const mY = e.clientY - rect.top;

      // Check hover index against active projected nodes list
      let foundHover: number | null = null;
      for (let i = 0; i < projectedNodesRef.current.length; i++) {
        const node = projectedNodesRef.current[i];
        const dist = getMouseProjDistance(e.clientX, e.clientY, node);
        if (dist < 18) {
          foundHover = i;
          break;
        }
      }
      hoveredIndexRef.current = foundHover;
      canvas.style.cursor = foundHover !== null ? "pointer" : (mouseRef.current.isDown ? "grabbing" : "grab");

      if (!mouseRef.current.isDown) return;

      const deltaX = e.clientX - mouseRef.current.lastX;
      const deltaY = e.clientY - mouseRef.current.lastY;

      // Update velocities and accumulate angles
      dragVelocityY = deltaX * 0.007;
      dragVelocityX = deltaY * 0.007;

      rotationRef.current.y += dragVelocityY;
      rotationRef.current.x += dragVelocityX;

      // Clamping pitch
      rotationRef.current.x = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, rotationRef.current.x));

      mouseRef.current.lastX = e.clientX;
      mouseRef.current.lastY = e.clientY;
    };

    const onMouseUp = (e: MouseEvent) => {
      mouseRef.current.isDown = false;
    };

    // Click checks to select skill
    const onCanvasClick = (e: MouseEvent) => {
      for (let i = 0; i < projectedNodesRef.current.length; i++) {
        const node = projectedNodesRef.current[i];
        const dist = getMouseProjDistance(e.clientX, e.clientY, node);
        if (dist < 22 && node.skill) {
          SoundManager.playSelect();
          onSelectSkill(node.skill);
          break;
        }
      }
    };

    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("click", onCanvasClick);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("click", onCanvasClick);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [activeSkillName, onSelectSkill]);

  return (
    <div ref={containerRef} className="w-full h-full relative aspect-square flex items-center justify-center">
      <canvas ref={canvasRef} className="rounded-lg shadow-inner shadow-black/40" />
      <div className="absolute left-1/2 -translate-x-1/2 bottom-2 text-[9px] text-zinc-500 font-mono text-center tracking-wider bg-zinc-950/40 border border-zinc-900 px-2 py-1 rounded select-none pointer-events-none">
        TOUCH-DRAG NODE ORB TO ORBIT COGNITIVE GALAXY
      </div>
    </div>
  );
};
