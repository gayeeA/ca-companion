import type { Chapter, Paper, PaperId } from "@/types/syllabus";

/**
 * SYLLABUS SOURCE & VERIFICATION STATUS
 * Structure follows the CA Foundation new-scheme syllabus (ICAI, notified 1 July 2023)
 * as reproduced by Taxscan (22 Jan 2024). It has NOT yet been checked line by line against
 * the official ICAI document applicable to May 2027. Before relying on it, compare with the
 * syllabus on icai.org (BoS Knowledge Portal) and edit this file; the UI reads only from here.
 * Titles are the headings used in that syllabus, not ICAI study-material chapter titles.
 */
export const SYLLABUS_META = {
  source: "ICAI new-scheme syllabus as published by Taxscan, 22 Jan 2024",
  retrievedOn: "2026-12-11",
  verifiedAgainstOfficialMay2027: false,
  officialUrl: "https://www.icai.org",
} as const;

export const PAPERS: Paper[] = [
  { id: "accounting", number: 1, name: "Accounting", marks: 100, format: "Subjective" },
  { id: "business-laws", number: 2, name: "Business Laws", marks: 100, format: "Subjective" },
  { id: "quantitative-aptitude", number: 3, name: "Quantitative Aptitude", marks: 100, format: "Objective (MCQ)" },
  { id: "business-economics", number: 4, name: "Business Economics", marks: 100, format: "Objective (MCQ)" },
];

type Raw = Omit<Chapter, "id" | "paperId" | "order">;
const build = (paperId: PaperId, rows: Raw[]): Chapter[] =>
  rows.map((r, i) => ({ ...r, paperId, order: i + 1, id: `${paperId}-${i + 1}` }));

const accounting = build("accounting", [
  { title: "Theoretical Framework", weightage: "5%-10%", topics: ["Meaning and scope of accounting", "Accounting concepts, principles and conventions", "Capital and revenue items; contingent assets and liabilities", "Accounting policies", "Valuation principles and accounting estimates", "Accounting Standards: concepts and objectives"] },
  { title: "Accounting Process: Recording and Trial Balance", group: "Accounting Process (30%-35%)", topics: ["Double-entry book-keeping", "Preparation of trial balance", "Rectification of errors"] },
  { title: "Bank Reconciliation Statement", group: "Accounting Process (30%-35%)", topics: ["Introduction and reasons for differences", "Preparation of the statement"] },
  { title: "Inventories", group: "Accounting Process (30%-35%)", topics: ["Meaning, basis and techniques of valuation", "Cost of inventory and net realisable value", "Record system"] },
  { title: "Depreciation and Amortization", group: "Accounting Process (30%-35%)", topics: ["Tangible and intangible assets", "Methods of computation", "Accounting treatment", "Change in depreciation method"] },
  { title: "Bills of Exchange and Promissory Notes", group: "Accounting Process (30%-35%)", topics: ["Meaning and accounting treatment", "Accommodation bills"] },
  { title: "Final Accounts of Sole Proprietors", weightage: "20%-25%", topics: ["Elements of financial statements", "Closing adjustment entries", "Trading account, profit and loss account, balance sheet"] },
  { title: "Financial Statements of Not-for-Profit Organizations", group: "Final accounts (20%-25%)", topics: ["Receipt and payment account", "Income and expenditure account and balance sheet", "Difference from profit and loss account"] },
  { title: "Accounts from Incomplete Records", group: "Final accounts (20%-25%)", topics: ["Excluding preparation of accounts based on ratios"] },
  { title: "Partnership and LLP Accounts", weightage: "15%-20%", topics: ["Final accounts of firms and LLPs", "Admission, retirement and death of a partner; goodwill", "Dissolution including piecemeal distribution"] },
  { title: "Company Accounts", weightage: "15%-25%", topics: ["Shares and debentures: definition and issue", "Forfeiture and re-issue of shares", "Redemption of preference shares and debentures", "Bonus issue and rights issue"] },
]);

const businessLaws = build("business-laws", [
  { title: "Indian Regulatory Framework", weightage: "0%-5%", topics: ["Major regulatory bodies: Ministry of Finance, MCA, SEBI, RBI, IBBI, Ministry of Law and Justice"] },
  { title: "The Indian Contract Act, 1872", weightage: "20%-30%", topics: ["General nature of contract, consideration, essential elements", "Performance and breach of contract", "Contingent and quasi-contract", "Indemnity and guarantee; bailment and pledge; agency"] },
  { title: "The Sale of Goods Act, 1930", weightage: "15%-20%", topics: ["Formation of the contract of sale", "Conditions and warranties", "Transfer of ownership and delivery", "Unpaid seller and his rights"] },
  { title: "The Indian Partnership Act, 1932", weightage: "15%-20%", topics: ["General nature of partnership", "Rights and duties of partners", "Reconstitution, registration and dissolution"] },
  { title: "The Limited Liability Partnership Act, 2008", weightage: "5%-10%", topics: ["Nature, scope and essential features", "Incorporation", "Differences from other forms of organisation"] },
  { title: "The Companies Act, 2013", weightage: "15%-20%", topics: ["Essential features, corporate veil, classes of companies", "Types of share capital", "Incorporation, memorandum and articles", "Doctrine of indoor management"] },
  { title: "The Negotiable Instruments Act, 1881", weightage: "10%-15%", topics: ["Meaning, characteristics and classification", "Negotiation", "Presentment of instruments; rules of compensation"] },
]);

const BM = "Part A: Business Mathematics (40 marks)";
const ST = "Part C: Statistics (40 marks)";
const quant = build("quantitative-aptitude", [
  { title: "Ratio and Proportion, Indices and Logarithms", group: BM, topics: ["Ratio, proportion, time and work", "Laws of indices, logarithms and anti-logarithms"] },
  { title: "Equations", group: BM, topics: ["Simultaneous linear equations up to three variables", "Quadratic and cubic equations in one variable"] },
  { title: "Linear Inequalities", group: BM, topics: ["Inequalities in one and two variables", "Solution space"] },
  { title: "Mathematics of Finance", group: BM, topics: ["Simple and compound interest", "Nominal and effective rate", "Present value, NPV, future value", "Perpetuity, annuities, sinking funds", "EMI, returns, CAGR"] },
  { title: "Permutations and Combinations", group: BM, topics: ["Factorial and permutations", "Circular permutations and restrictions", "Combinations"] },
  { title: "Sequence and Series", group: BM, topics: ["Arithmetic and geometric progression", "Relationship between AM and GM", "Business applications"] },
  { title: "Sets, Relations and Functions", group: BM, topics: ["Basics of limits and continuity"] },
  { title: "Differential and Integral Calculus (Basic Applications)", group: BM, topics: ["Applications in business and economics", "Excluding trigonometric applications"] },
  { title: "Logical Reasoning", group: "Part B: Logical Reasoning (20 marks)", topics: ["Number series, coding-decoding, odd man out", "Direction tests", "Seating arrangements", "Blood relations"] },
  { title: "Statistical Representation of Data", group: ST, topics: ["Diagrammatic representation", "Frequency distribution", "Histogram, frequency polygon, ogive, pie chart"] },
  { title: "Sampling", group: ST, topics: ["Basic principles of sampling theory", "Sample survey vs complete enumeration", "Types of sampling; sampling and non-sampling errors"] },
  { title: "Measures of Central Tendency and Dispersion", group: ST, topics: ["Mean, median, mode", "Mean deviation, quartiles and quartile deviation", "Standard deviation and coefficient of variation"] },
  { title: "Probability", group: ST, topics: ["Independent, dependent and mutually exclusive events", "Total and compound probability; Bayes' theorem"] },
  { title: "Theoretical Distributions", group: ST, topics: ["Random variables and expectation", "Binomial and Poisson distributions", "Normal distribution: basic applications"] },
  { title: "Correlation and Regression", group: ST, topics: ["Scatter diagram, Karl Pearson's coefficient", "Rank correlation", "Regression lines, equations and coefficients"] },
  { title: "Index Numbers", group: ST, topics: ["Uses and construction problems", "Methods of construction; BSE Sensex and NSE"] },
]);

const economics = build("business-economics", [
  { title: "Introduction to Business Economics", weightage: "5%", topics: ["Meaning and scope", "Basic problems of an economy and the price mechanism"] },
  { title: "Theory of Demand and Supply", weightage: "10%", topics: ["Demand, its determinants and elasticity", "Consumer behaviour: indifference curve approach", "Supply and elasticity of supply", "Market equilibrium and social efficiency"] },
  { title: "Theory of Production and Cost", weightage: "10%", topics: ["Factors of production; short and long run", "Variable proportions; returns to scale; producer's equilibrium", "Concepts of cost"] },
  { title: "Price Determination in Different Markets", weightage: "15%", topics: ["Perfect competition, monopoly, monopolistic competition", "Game theory and oligopoly", "Price-output determination"] },
  { title: "Determination of National Income", weightage: "15%", topics: ["Macro aggregates and measurement", "Keynes' two, three and four sector models"] },
  { title: "Business Cycles", weightage: "5%", topics: ["Meaning, phases, features and causes"] },
  { title: "Public Finance", weightage: "10%", topics: ["Fiscal functions; Centre and State finance", "Market failure and intervention", "Budget making and public debt", "Fiscal policy"] },
  { title: "Money Market", weightage: "10%", topics: ["Money demand and theories", "Money supply, cryptocurrency and new terms", "Monetary policy"] },
  { title: "International Trade", weightage: "10%", topics: ["Trade theories incl. Krugman", "Trade policy instruments and negotiations", "Exchange rates; foreign direct investment"] },
  { title: "Indian Economy", weightage: "10%", topics: ["As listed in the syllabus: pre-1950, 1950-1991, 1991 onwards"] },
]);

export const CHAPTERS: Chapter[] = [...accounting, ...businessLaws, ...quant, ...economics];

export const getPaper = (id: string) => PAPERS.find((p) => p.id === id);
export const getChapter = (id: string) => CHAPTERS.find((c) => c.id === id);
export const chaptersOf = (paperId: PaperId) => CHAPTERS.filter((c) => c.paperId === paperId);
