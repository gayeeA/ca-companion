import { useEffect, useState, type FormEvent } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import type { Profile } from "@/types/planner";

const input = "mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md";

export default function Settings() {
  const { mode, email, signOut } = useAuth();
  const { profile, updateProfile, store, reportError } = useData();
  const [name, setName] = useState(profile.fullName);
  const [lang, setLang] = useState<Profile["languagePref"]>(profile.languagePref);
  const [msg, setMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => { setName(profile.fullName); setLang(profile.languagePref); }, [profile]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (name.trim().length < 2) return setFormError("Enter your name.");
    setFormError(null);
    try {
      await updateProfile({ fullName: name.trim(), languagePref: lang });
      setMsg("Settings saved.");
    } catch (err) {
      reportError(err);
    }
  }

  async function exportBackup() {
    try {
      const data = await store.exportAll();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `ca-companion-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      reportError(err);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-headline-lg">Settings</h1>
      <Card>
        <CardHeader title="Profile and language" />
        <form onSubmit={save} noValidate className="space-y-4">
          <label className="block text-label-md text-on-surface-variant">Full name
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block text-label-md text-on-surface-variant">AI tutor language
            <select className={input} value={lang} onChange={(e) => setLang(e.target.value as Profile["languagePref"])}>
              <option value="en">English</option>
              <option value="en_te">English + Telugu</option>
            </select>
          </label>
          {formError && <p role="alert" className="text-body-sm text-error">{formError}</p>}
          {msg && <p role="status" className="text-body-sm text-success">{msg}</p>}
          <Button type="submit">Save settings</Button>
        </form>
      </Card>
      <Card>
        <CardHeader title="Account and data"
          subtitle={mode === "cloud" ? `Signed in as ${email}` : "Local mode: data is saved only in this browser. Add Supabase keys to sync across devices."} />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportBackup}>Export study backup</Button>
          {mode === "cloud" && <Button variant="secondary" onClick={() => signOut().catch(reportError)}>Sign out</Button>}
        </div>
      </Card>
    </div>
  );
}
