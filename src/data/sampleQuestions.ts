import type { Question } from "@/types/entities";

/**
 * SAMPLE PRACTICE QUESTIONS: written for testing the app. They are NOT ICAI questions,
 * NOT from any past paper, and carry no official answer key. Replace/extend via CSV or JSON import.
 */
type S = Omit<Question, "created_at" | "source" | "marks"> & { marks?: number };
const mcq = (n: number, chapter_id: string, difficulty: Question["difficulty"], body: string, options: string[], correct: number, explanation: string): S =>
  ({ id: `sample-${n}`, chapter_id, kind: "mcq", difficulty, body, options, correct_option: correct, explanation });

const rows: S[] = [
  mcq(1, "accounting-3", "medium", "A cheque issued to a supplier has not yet been presented to the bank. Compared with the cash book balance, the bank statement (pass book) balance will be:",
    ["Higher", "Lower", "Equal", "Cannot be determined"], 0, "The cash book already shows the payment, but the bank has not yet debited the account, so the bank statement balance is still higher."),
  mcq(2, "accounting-5", "easy", "A machine costs ₹1,00,000, has an estimated scrap value of ₹10,000 and a useful life of 5 years. Annual depreciation under the straight line method is:",
    ["₹20,000", "₹18,000", "₹16,000", "₹22,000"], 1, "(1,00,000 − 10,000) ÷ 5 = ₹18,000."),
  mcq(3, "accounting-5", "medium", "A machine costing ₹2,00,000 is depreciated at 10% p.a. on the written down value method. Depreciation for the second year is:",
    ["₹20,000", "₹18,000", "₹16,200", "₹19,000"], 1, "Year 1: ₹20,000, leaving ₹1,80,000. Year 2: 10% of ₹1,80,000 = ₹18,000."),
  mcq(4, "accounting-1", "easy", "Which accounting concept assumes the business will continue operating for the foreseeable future?",
    ["Going concern", "Accrual", "Prudence", "Materiality"], 0, "The going concern assumption underlies the valuation of assets and liabilities at cost rather than break-up value."),
  mcq(5, "business-laws-2", "easy", "Under the Indian Contract Act, 1872, an agreement enforceable by law is a:",
    ["Contract", "Proposal", "Promise", "Consideration"], 0, "Section 2(h) defines a contract as an agreement enforceable by law."),
  mcq(6, "business-laws-3", "medium", "Under the Sale of Goods Act, 1930, a stipulation essential to the main purpose of the contract, whose breach lets the buyer repudiate the contract, is a:",
    ["Condition", "Warranty", "Guarantee", "Lien"], 0, "A condition goes to the root of the contract; breach of a warranty only gives a right to damages."),
  mcq(7, "quantitative-aptitude-4", "easy", "Simple interest on ₹10,000 at 8% per annum for 3 years is:",
    ["₹2,000", "₹2,400", "₹2,597", "₹2,800"], 1, "SI = P × r × t = 10,000 × 0.08 × 3 = ₹2,400."),
  mcq(8, "quantitative-aptitude-6", "easy", "In an arithmetic progression the first term is 3 and the common difference is 4. The 10th term is:",
    ["36", "39", "43", "40"], 1, "a + (n − 1)d = 3 + 9 × 4 = 39."),
  mcq(9, "quantitative-aptitude-12", "easy", "The arithmetic mean of 4, 6, 8, 10 and 12 is:",
    ["7", "8", "9", "10"], 1, "Sum = 40, and 40 ÷ 5 = 8."),
  mcq(10, "quantitative-aptitude-13", "easy", "Two fair coins are tossed. The probability that both show heads is:",
    ["1/2", "1/4", "1/3", "3/4"], 1, "Each coin shows heads with probability 1/2; independent events multiply: 1/2 × 1/2 = 1/4."),
  mcq(11, "business-economics-2", "easy", "Other things being equal, when the price of a normal good falls, the quantity demanded generally:",
    ["Increases", "Decreases", "Stays the same", "Falls to zero"], 0, "This is the law of demand: price and quantity demanded move in opposite directions."),
  mcq(12, "business-economics-4", "easy", "A market with a single seller and no close substitutes is called:",
    ["Perfect competition", "Monopoly", "Monopolistic competition", "Oligopoly"], 1, "One seller and no close substitutes are the defining features of monopoly."),
  mcq(13, "quantitative-aptitude-5", "easy", "In how many ways can 4 distinct books be arranged in a row on a shelf?",
    ["12", "24", "16", "64"], 1, "4! = 4 × 3 × 2 × 1 = 24."),
  mcq(14, "quantitative-aptitude-1", "medium", "If a : b = 2 : 3 and b : c = 4 : 5, then a : c is:",
    ["8 : 15", "2 : 5", "6 : 5", "4 : 5"], 0, "Make b equal: a : b = 8 : 12 and b : c = 12 : 15, so a : c = 8 : 15."),
  { id: "sample-15", chapter_id: "accounting-3", kind: "descriptive", difficulty: "easy", marks: 4,
    body: "State any four reasons for a difference between the cash book balance and the bank statement balance.", options: null, correct_option: null,
    explanation: "Key points: cheques issued but not yet presented; cheques deposited but not yet credited by the bank; direct deposits, interest or bank charges not yet recorded in the cash book; errors in either record." },
  { id: "sample-16", chapter_id: "business-laws-2", kind: "descriptive", difficulty: "medium", marks: 5,
    body: "List the essential requirements of a valid contract under the Indian Contract Act, 1872.", options: null, correct_option: null,
    explanation: "Key points: an agreement (offer and acceptance); competent parties; free consent; lawful consideration; lawful object; the agreement must not be expressly declared void." },
];

export const SAMPLE_QUESTIONS: Question[] = rows.map((r) => ({
  marks: 1, ...r, source: "sample" as const, created_at: "2026-01-01T00:00:00.000Z",
}));
