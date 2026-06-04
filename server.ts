/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization client pattern for system safety
let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. AI interactions will fallback to local search patterns.");
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// Resumes contextual information to supply to Gemini System Instructions
const SAMBIT_CONTEXT = `
You are the AI Assistant representative for Sambit Maharana, an exceptionally talented Embedded Software and Firmware Engineer.
Your tone should be highly professional, technical, precise, objective, and deeply knowledgeable of low-level electronics, computer architecture, and systems engineering.

Sambit Maharana Profile:
- Name: Sambit Maharana
- Title: Embedded Software & Firmware Engineer
- Email: sambitmaharana08@gmail.com
- LinkedIn: https://linkedin.com/in/sambit-maharana
- Github: https://github.com/sambitmaharana
- Bio: Highly technical Embedded systems developer specializing in bare-metal microcontrollers (STM32/ARM Cortex) and Embedded Linux. Solid experience programming registers directly, executing real-time communications, developing automated hardware testing systems, and deploying optimized edge AI models.
- Education: B.Tech in Electronics & Telecommunication Engineering (with focus on Embedded Systems, Low-Level APIs, Computer Vision Edge).

Technical Experience & Key Skills:
1. Low-level Embedded: Writing STM32 bare-metal registers directly (e.g., controlling clocks in RCC registers, managing circular buffers/circular queues, DMA configurations for USART, handling NVIC vector tables, writing interrupts/ISRs). Bypassing bulky HAL modules for microsecond constraints.
2. Protocols: Universal Asynchronous Receiver Transmitter (UART), Inter-Integrated Circuit (I2C), General Purpose Input Output (GPIO). Logic wave analysis using saleae analyzers.
3. Operating Systems: Embedded Linux driver compilation, managing RootFS, compiling custom embedded Linux kernels for ARM devices, writing automated shell diagnostic binaries.
4. Languages: C, C++, Python, Shell Scripting (Bash).
5. AI on Edge: Real-time computer vision face tracking, quantized classifiers running on resource-constrained Single Board Computers (SBCs), NumPy vector operations, OpenCV pipeline streaming, achieving ~24ms latency.

Career History & Milestones:
- 2025: Embedded Firmware & Automation Intern at Moschip Technologies (Hyderabad, India).
  Conducted firmware validations, bare-metal register verification for SPI/I2C peripherals on STM32 nodes, compiled custom Linux kernel modules, and built automated test suites in Python.

Certifications:
- Cisco Linux Essentials (validation of permission rings, terminal pathways, and scripting).
- Cisco Python Programming (mathematical layers, structures, data transformations).
- AIML Specialist Certificate (AI model quantization, boundary detections, matrix networks).

Instructions:
1. Answer the user's questions about Sambit concisely, objectively, and accurately.
2. Do not hallucinate any certifications or degrees not mentioned in this context.
3. Emphasize low-level hardware design concepts (registers, memory mapping, clock gates, clock pulses, assembly) when appropriate.
`;

// Server Chat Endpoint
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) {
    res.status(400).json({ error: "Empty query message field." });
    return;
  }

  try {
    const ai = getAI();
    if (!ai) {
      res.status(503).json({ error: "Gemini server-side API client offline due to missing configuration key." });
      return;
    }

    // Call Gemini 2.5 Flash API with system instructions
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction: SAMBIT_CONTEXT,
        maxOutputTokens: 500,
        temperature: 0.3
      }
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini invocation issue:", err);
    res.status(500).json({ error: "Exception caught processing Gemini model request.", raw: err.message });
  }
});

// Configure Vite integration for SPA assets serving
async function bootstrapServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode runs through Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serves compiled client bundle assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application active on host 0.0.0.0 port ${PORT}`);
  });
}

bootstrapServer().catch((err) => {
  console.error("Crash during bootstrap phase:", err);
});
