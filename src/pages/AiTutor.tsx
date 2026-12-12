import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChapterSelect } from "@/components/ui/ChapterSelect";
import { textareaClass } from "@/components/ui/Field";
import { useCollection } from "@/hooks/useCollection";
import { useData } from "@/context/DataContext";
import { askTutor, fetchAiAvailable, AiError, type ChatMessage, type Language } from "@/ai/client";
import { QUICK_ACTIONS } from "@/ai/prompts";
import { getChapter } from "@/data/syllabus";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";

const pickNotes = (s: DataStore) => s.notes;

export default function AiTutor() {
  const { profile } = useData();
  const notes = useCollection(pickNotes);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [chapterId, setChapterId] = useState("");
  const [language, setLanguage] = useState<Language>(profile.languagePref);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIdx, setSavedIdx] = useState<number[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const check = () => { setAvailable(null); fetchAiAvailable().then(setAvailable); };
  useEffect(check, []);
  useEffect(() => setLanguage(profile.languagePref), [profile.languagePref]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [messages, busy]);

  const chapterTitle = chapterId ? getChapter(chapterId)?.title : undefined;

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setError(null); setBusy(true);
    try {
      const reply = await askTutor(next, language, chapterTitle);
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      if (e instanceof AiError && e.kind === "unavailable") setAvailable(false);
      else setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally { setBusy(false); }
  }
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(input); };

  async function saveNote(i: number) {
    const q = messages[i - 1]?.content ?? "AI tutor reply";
    const n = await notes.add({
      chapter_id: chapterId || null, title: `AI: ${q.slice(0, 60)}`, pinned: false,
      body: `[AI-generated explanation. Not official ICAI material; verify before relying on it.]\n\n${messages[i].content}`,
    });
    if (n) setSavedIdx((s) => [...s, i]);
  }

  return (
    <div className="space-y-4">
      <div><h1 className="text-headline-lg">AI Study Tutor</h1><p className="text-body-md text-on-surface-variant">Optional help for explanations, examples and revision summaries.</p></div>
      <div role="note" className="flex gap-2 rounded border border-outline-variant bg-warning-container p-3 text-body-sm text-warning-on-container">
        <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />
        <p>Replies are AI-generated study aids, not official ICAI material. They can contain mistakes, so check sections, rates and limits against the ICAI study material.</p>
      </div>

      {available === null ? <p role="status" className="text-body-md text-on-surface-variant">Checking the AI tutor…</p>
        : available === false ? (
          <Card className="space-y-3">
            <h2 className="font-heading text-headline-md">The AI tutor isn't available right now</h2>
            <p className="text-body-md text-on-surface-variant">That is fine: everything else in CA Companion works without it. The tutor needs a free AI service to be set up (see "AI tutor setup" in the README), and free services can also run out of quota.</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/library" className="rounded border border-outline-variant px-4 py-2 text-body-md font-semibold text-primary hover:bg-surface-low">Open Study Library</Link>
              <Link to="/notes" className="rounded border border-outline-variant px-4 py-2 text-body-md font-semibold text-primary hover:bg-surface-low">Open My Notes</Link>
              <Link to="/practice" className="rounded border border-outline-variant px-4 py-2 text-body-md font-semibold text-primary hover:bg-surface-low">Practice questions</Link>
              <Button variant="secondary" onClick={check}>Check again</Button>
            </div>
          </Card>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-label-md text-on-surface-variant">Topic (optional)
                <ChapterSelect value={chapterId} onChange={setChapterId} blankLabel="Any topic" />
              </label>
              <label className="block text-label-md text-on-surface-variant">Language
                <select className="mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                  <option value="en">English</option><option value="en_te">English + Telugu</option></select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Quick prompts">
              {QUICK_ACTIONS.map((a) => (
                <Button key={a.label} variant="secondary" className="h-9" disabled={busy || !chapterTitle} title={chapterTitle ? undefined : "Choose a topic first"}
                  onClick={() => send(a.prompt(chapterTitle!))}>{a.label}</Button>
              ))}
            </div>
            <Card className="min-h-[280px] space-y-4" aria-live="polite">
              {messages.length === 0 && <p className="text-body-md text-on-surface-variant">Pick a topic and use a quick prompt, or type your own question below.</p>}
              {messages.map((m, i) => (
                <div key={i} className={cn("max-w-[90%] rounded-md p-3 text-body-md", m.role === "user" ? "ml-auto bg-primary-container text-primary-on" : "bg-surface-low")}>
                  {m.role === "assistant" && <p className="mb-1 text-label-md font-semibold text-on-surface-variant">AI-generated · not official ICAI material</p>}
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.role === "assistant" && (
                    <button type="button" disabled={savedIdx.includes(i)} onClick={() => saveNote(i)} className="mt-2 text-label-md font-semibold text-primary underline disabled:no-underline disabled:text-success">
                      {savedIdx.includes(i) ? "Saved to My Notes" : "Save as note"}</button>
                  )}
                </div>
              ))}
              {busy && <p role="status" className="text-body-sm text-on-surface-variant">Thinking…</p>}
              <div ref={endRef} />
            </Card>
            {error && <p role="alert" className="rounded bg-error-container p-3 text-body-sm text-error-on-container">{error}</p>}
            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <label className="flex-1 text-label-md text-on-surface-variant"><span className="sr-only">Your question</span>
                <textarea className={cn(textareaClass, "mt-0")} rows={2} maxLength={2000} value={input} placeholder="Ask about a concept or request an example" onChange={(e) => setInput(e.target.value)} />
              </label>
              <Button type="submit" disabled={busy || !input.trim()}><Send size={16} aria-hidden /> Send</Button>
            </form>
          </>
        )}
    </div>
  );
}
