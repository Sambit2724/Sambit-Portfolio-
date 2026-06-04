/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Skill {
  name: string;
  category: "Languages" | "Embedded STM32" | "Protocols" | "Systems" | "AI/ML";
  level: number; // 0 to 100
  experienceYears: number;
  projectsCount: number;
  description: string;
  codeSnippet: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  tech: string[];
  description: string;
  bullets: string[];
  codeHighlight: string;
  metricLabel: string;
  metricValue: string;
}

export interface TimelineEvent {
  year: string;
  role: string;
  company: string;
  location: string;
  description: string;
  bullets: string[];
  icon: string;
}

export interface TerminalCommandResponse {
  output: string | string[];
  type?: "success" | "error" | "info" | "system";
}
