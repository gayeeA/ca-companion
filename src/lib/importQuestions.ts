import { parseCsv } from "./csv";
import { getChapter } from "@/data/syllabus";
import type { NewRow } from "./data/repo";
import type { Difficulty, Question } from "@/types/entities";

export type NewQuestion = NewRow<Question>;
export interface ImportResult { valid: NewQuestion[]; errors: string[] }

export const MAX_IMPORT_ROWS = 500;
const DIFFS: Difficulty[] = ["easy", "medium", "hard"];

export const CSV_TEMPLATE =
  "chapter_id,kind,difficulty,body,option_a,option_b,option_c,option_d,correct,explanation,marks\n" +
  'accounting-5,mcq,easy,"Your question text?",Option A,Option B,Option C,Option D,B,Why B is right,1\n' +
  'accounting-3,descriptive,medium,"Your descriptive question?",,,,,,Key points for self-checking,5\n';

type Raw = Record<string, unknown>;

function normalise(raw: Raw, label: string): { q?: NewQuestion; error?: string } {
  const text = (k: string) => (raw[k] === undefined || raw[k] === null ? "" : String(raw[k]).trim());
  const chapter = text("chapter_id");
  if (!getChapter(chapter)) return { error: `${label}: unknown chapter_id "${chapter}"` };
  const kind = text("kind").toLowerCase() || "mcq";
  if (kind !== "mcq" && kind !== "descriptive") return { error: `${label}: kind must be mcq or descriptive` };
  const difficulty = (text("difficulty").toLowerCase() || "medium") as Difficulty;
  if (!DIFFS.includes(difficulty)) return { error: `${label}: difficulty must be easy, medium or hard` };
  const body = text("body");
  if (!body) return { error: `${label}: body is empty` };
  const marks = text("marks") ? Number(text("marks")) : kind === "mcq" ? 1 : 5;
  if (!Number.isFinite(marks) || marks <= 0) return { error: `${label}: marks must be a positive number` };

  let options: string[] | null = null;
  let correct: number | null = null;
  if (kind === "mcq") {
    options = Array.isArray(raw.options)
      ? (raw.options as unknown[]).map((o) => String(o).trim())
      : ["a", "b", "c", "d"].map((l) => text(`option_${l}`)).filter(Boolean);
    if (options.length < 2 || options.some((o) => !o)) return { error: `${label}: an MCQ needs at least 2 non-empty options` };
    const c = raw.correct_option ?? raw.correct;
    const idx = typeof c === "number" ? c : /^[a-d]$/i.test(String(c ?? "").trim()) ? "abcd".indexOf(String(c).trim().toLowerCase()) : NaN;
    if (!Number.isInteger(idx) || idx < 0 || idx >= options.length) return { error: `${label}: correct answer must be A-D (or a 0-based option index) within the options given` };
    correct = idx;
  }
  return { q: { chapter_id: chapter, kind, difficulty, body, options, correct_option: correct, explanation: text("explanation") || null, marks, source: "imported" } };
}

export function parseQuestionFile(filename: string, content: string): ImportResult {
  const valid: NewQuestion[] = [];
  const errors: string[] = [];
  let rows: Raw[] = [];
  try {
    if (filename.toLowerCase().endsWith(".json")) {
      const data: unknown = JSON.parse(content);
      if (!Array.isArray(data)) return { valid, errors: ["JSON must be an array of question objects."] };
      rows = data as Raw[];
    } else {
      const table = parseCsv(content);
      if (table.length < 2) return { valid, errors: ["The file has no data rows."] };
      const header = table[0].map((h) => h.trim().toLowerCase());
      rows = table.slice(1).map((cells) => Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""])));
    }
  } catch {
    return { valid, errors: ["Could not read the file. Check that it is valid CSV or JSON."] };
  }
  if (rows.length > MAX_IMPORT_ROWS) return { valid, errors: [`Import at most ${MAX_IMPORT_ROWS} questions at a time.`] };
  rows.forEach((r, i) => {
    const { q, error } = normalise(r, `Row ${i + 1}`);
    if (q) valid.push(q); else if (error) errors.push(error);
  });
  return { valid, errors };
}
