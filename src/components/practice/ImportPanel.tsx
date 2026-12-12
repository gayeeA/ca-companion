import { useState, type ChangeEvent } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CSV_TEMPLATE, parseQuestionFile, type ImportResult } from "@/lib/importQuestions";
import type { NewQuestion } from "@/lib/importQuestions";

export function ImportPanel({ onImport }: { onImport: (rows: NewQuestion[]) => Promise<number> }) {
  const [result, setResult] = useState<ImportResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setMessage(null);
    if (!file) return;
    if (file.size > 2_000_000) return setResult({ valid: [], errors: ["File is larger than 2 MB."] });
    setResult(parseQuestionFile(file.name, await file.text()));
  }
  async function confirm() {
    if (!result?.valid.length) return;
    setBusy(true);
    const n = await onImport(result.valid);
    setBusy(false);
    setMessage(`Imported ${n} of ${result.valid.length} questions.`);
    setResult(null);
  }
  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "question-template.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader title="Import questions" subtitle="CSV or JSON, up to 500 questions. Only import questions you are allowed to use." />
      <div className="flex flex-wrap items-center gap-2">
        <input type="file" accept=".csv,.json" aria-label="Choose a CSV or JSON file" onChange={onFile} className="text-body-sm" />
        <Button variant="secondary" onClick={downloadTemplate}>Download CSV template</Button>
      </div>
      {result && (
        <div className="mt-4 space-y-2">
          <p className="tabular text-body-md font-semibold">{result.valid.length} valid · {result.errors.length} with problems</p>
          {result.errors.length > 0 && (
            <ul className="max-h-40 list-disc overflow-auto rounded bg-error-container p-3 pl-7 text-body-sm text-error-on-container">
              {result.errors.slice(0, 20).map((e) => <li key={e}>{e}</li>)}
              {result.errors.length > 20 && <li>…and {result.errors.length - 20} more</li>}
            </ul>
          )}
          <Button disabled={busy || result.valid.length === 0} onClick={confirm}>{busy ? "Importing…" : `Import ${result.valid.length} valid questions`}</Button>
        </div>
      )}
      {message && <p role="status" className="mt-3 text-body-md font-semibold text-success">{message}</p>}
    </Card>
  );
}
