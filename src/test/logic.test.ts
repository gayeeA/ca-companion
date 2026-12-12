import { describe, expect, it } from "vitest";
import { parseCsv } from "@/lib/csv";
import { parseQuestionFile, CSV_TEMPLATE } from "@/lib/importQuestions";
import { nextInterval, reviewResult } from "@/lib/spaced";
import { percent, scoreMcq, shuffle } from "@/lib/scoring";
import { isHttpUrl, youtubeId } from "@/lib/youtube";
import { SAMPLE_QUESTIONS } from "@/data/sampleQuestions";
import { getChapter } from "@/data/syllabus";

describe("scoring", () => {
  it("awards, deducts and ignores correctly", () => {
    expect(scoreMcq(1, 1, 1, 0.25)).toEqual({ correct: true, marks: 1 });
    expect(scoreMcq(0, 1, 1, 0.25)).toEqual({ correct: false, marks: -0.25 });
    expect(scoreMcq(null, 1, 1, 0.25)).toEqual({ correct: null, marks: 0 });
    expect(scoreMcq(0, 1, 2, 0)).toEqual({ correct: false, marks: -0 });
  });
  it("percent and shuffle behave", () => {
    expect(percent(1, 3)).toBe(33.33);
    expect(percent(5, 0)).toBe(0);
    const out = shuffle([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("spaced repetition", () => {
  it("grows intervals and resets on 'again'", () => {
    expect(nextInterval(10, "again")).toBe(1);
    expect(nextInterval(1, "good")).toBe(2);
    expect(nextInterval(4, "good")).toBe(8);
    expect(nextInterval(1, "easy")).toBe(4);
    expect(nextInterval(10, "hard")).toBe(12);
  });
  it("computes the next due date", () => {
    expect(reviewResult(2, "good", "2026-12-30").due_date).toBe("2027-01-03");
  });
});

describe("youtube helpers", () => {
  it("extracts ids from common URL shapes", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ?t=5")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(youtubeId("not a url")).toBeNull();
  });
  it("only accepts http(s) links", () => {
    expect(isHttpUrl("https://icai.org")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
  });
});

describe("csv + question import", () => {
  it("parses quoted fields, escaped quotes and embedded newlines", () => {
    expect(parseCsv('a,"b, c","d ""e"""\n1,"x\ny",3\n')).toEqual([["a", "b, c", 'd "e"'], ["1", "x\ny", "3"]]);
  });
  it("accepts the downloadable template", () => {
    const r = parseQuestionFile("t.csv", CSV_TEMPLATE);
    expect(r.errors).toEqual([]);
    expect(r.valid).toHaveLength(2);
    expect(r.valid[0]).toMatchObject({ kind: "mcq", correct_option: 1, source: "imported" });
  });
  it("reports bad rows without dropping good ones", () => {
    const csv = "chapter_id,kind,body,option_a,option_b,correct\nnope-1,mcq,Q?,a,b,A\naccounting-3,mcq,Q2?,a,b,C\naccounting-3,mcq,Q3?,a,b,B\n";
    const r = parseQuestionFile("x.csv", csv);
    expect(r.valid).toHaveLength(1);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toMatch(/Row 1.*unknown chapter_id/);
  });
  it("imports JSON arrays and rejects non-arrays", () => {
    const json = JSON.stringify([{ chapter_id: "accounting-3", kind: "mcq", body: "Q?", options: ["a", "b"], correct_option: 0 }]);
    expect(parseQuestionFile("q.json", json).valid).toHaveLength(1);
    expect(parseQuestionFile("q.json", "{}").errors[0]).toMatch(/array/);
    expect(parseQuestionFile("q.json", "not json").errors[0]).toMatch(/Could not read/);
  });
});

describe("sample question bank", () => {
  it("is well-formed and clearly labelled", () => {
    for (const q of SAMPLE_QUESTIONS) {
      expect(getChapter(q.chapter_id), q.id).toBeDefined();
      expect(q.source).toBe("sample");
      if (q.kind === "mcq") {
        expect(q.options!.length).toBeGreaterThanOrEqual(2);
        expect(q.correct_option).toBeGreaterThanOrEqual(0);
        expect(q.correct_option!).toBeLessThan(q.options!.length);
      }
    }
  });
});
