export type PaperId = "accounting" | "business-laws" | "quantitative-aptitude" | "business-economics";

export interface Chapter {
  id: string;
  paperId: PaperId;
  /** Position in the syllabus order (not ICAI study-material chapter numbering). */
  order: number;
  title: string;
  /** Optional grouping, e.g. a part of Quantitative Aptitude. */
  group?: string;
  /** ICAI section weightage range as published, e.g. "5%-10%". */
  weightage?: string;
  topics: string[];
}

export interface Paper {
  id: PaperId;
  number: 1 | 2 | 3 | 4;
  name: string;
  marks: number;
  format: "Subjective" | "Objective (MCQ)";
}
