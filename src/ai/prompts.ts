export interface QuickAction { label: string; prompt: (topic: string) => string }

export const QUICK_ACTIONS: QuickAction[] = [
  { label: "Explain simply", prompt: (t) => `Explain ${t} in simple words, step by step, for a CA Foundation student.` },
  { label: "Give an example", prompt: (t) => `Give one worked example for ${t}, with the numbers shown clearly.` },
  { label: "Practice questions", prompt: (t) => `Write 3 practice questions on ${t}, label them as AI-generated, then give the answers separately.` },
  { label: "Revision summary", prompt: (t) => `Give a 5-point revision summary of ${t} that I can read in two minutes.` },
];
