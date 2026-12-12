export interface McqScore { correct: boolean | null; marks: number }

/**
 * Objective marking. Unanswered = 0. A wrong answer loses `negativeFraction` of the
 * question's marks (0.25 on a 1-mark question = 0.25 marks); set 0 for no negative marking.
 */
export function scoreMcq(selected: number | null, correctOption: number, marks: number, negativeFraction: number): McqScore {
  if (selected === null) return { correct: null, marks: 0 };
  if (selected === correctOption) return { correct: true, marks };
  return { correct: false, marks: -round2(marks * negativeFraction) };
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const percent = (n: number, d: number) => (d <= 0 ? 0 : round2((n / d) * 100));

export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
