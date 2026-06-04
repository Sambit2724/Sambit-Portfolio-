/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ElectronFlowProps {
  theme: string;
}

export const ElectronFlow: React.FC<ElectronFlowProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", handleResize);

    const particles: Particle[] = [];
    const mouse = { x: -1000, y: -1000, vx: 0, vy: 0 };
    const lastMouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e: MouseEvent) => {
      lastMouse.x = mouse.x;
      lastMouse.y = mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.vx = mouse.x - lastMouse.x;
      mouse.vy = mouse.y - lastMouse.y;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable = target.closest("button") || target.closest("a") || target.closest('[role="button"]') || target.tagName.toLowerCase() === "canvas"; // For 3D canvas interaction
      
      if (isClickable) {
        for (let i = 0; i < 12; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 3 + 1;
          particles.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: Math.random() * 30 + 20,
            size: Math.random() * 2 + 1.5,
            color: getThemeColor()
          });
        }
      }
    };
    window.addEventListener("mouseover", handleMouseOver);

    const getThemeColor = () => {
      if (theme === "Cyberpunk Neon") {
        const colors = ["255, 0, 255", "0, 255, 255"];
        return colors[Math.floor(Math.random() * colors.length)];
      }
      if (theme === "Space Galaxy") {
        const colors = ["255, 255, 255", "150, 150, 255"];
        return colors[Math.floor(Math.random() * colors.length)];
      }
      // Dark Circuit Board / Default
      const colors = ["0, 242, 255", "74, 246, 38"]; // Cyan & Green
      return colors[Math.floor(Math.random() * colors.length)];
    };

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const speed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
      if (speed > 1) {
        // Add particles
        for (let i = 0; i < 2; i++) {
          const isHoriz = Math.random() > 0.5;
          const vel = (Math.random() * 2 + 1) * (Math.random() > 0.5 ? 1 : -1);
          
          particles.push({
            x: mouse.x + (Math.random() * 10 - 5),
            y: mouse.y + (Math.random() * 10 - 5),
            vx: isHoriz ? vel : 0,
            vy: !isHoriz ? vel : 0,
            life: 1,
            maxLife: Math.random() * 60 + 40,
            size: Math.random() * 1.5 + 0.5,
            color: getThemeColor()
          });
        }
      }

      mouse.vx *= 0.8;
      mouse.vy *= 0.8;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        
        // Turn 90 degrees randomly to mimic circuit traces
        if (Math.random() < 0.05) {
          const temp = p.vx;
          p.vx = p.vy * (Math.random() > 0.5 ? 1 : -1);
          p.vy = temp * (Math.random() > 0.5 ? 1 : -1);
        }

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        } else {
          ctx.beginPath();
          // Fade in and out
          let pAlpha = 1;
          if (p.life < 10) pAlpha = p.life / 10;
          else if (p.maxLife - p.life < 20) pAlpha = (p.maxLife - p.life) / 20;

          ctx.fillStyle = `rgba(${p.color}, ${pAlpha})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  // Use position fixed so it covers the entire viewport and z-[0] to stay behind content but above background color.
  // Wait, if it's z-[0], and App bg is on the parent div, what happens? 
  // Parent div: z-index not set. It'll be a sibling to the rest of the app content if we put it first.
  return (
    <canvas 
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
};
