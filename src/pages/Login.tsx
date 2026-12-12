import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { mode: backend, userId, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (backend === "local" || userId) return <Navigate to="/dashboard" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null); setNotice(null);
    if (mode === "signup" && name.trim().length < 2) return setError("Enter your name.");
    if (!EMAIL_RE.test(email)) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    setBusy(true);
    try {
      if (mode === "signin") await signIn(email, password);
      else if (!(await signUp(name.trim(), email, password)))
        setNotice("Account created. Check your email and confirm your address, then sign in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const field = "mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-secondary-container p-12 lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded bg-primary-container text-primary-on"><GraduationCap size={20} aria-hidden /></span>
          <span className="font-heading text-title-lg">CA Companion</span>
        </div>
        <div>
          <h1 className="text-display-lg text-secondary-on-container">Turn coaching classes into exam-ready mastery.</h1>
          <p className="mt-4 max-w-md text-body-lg text-secondary-on-container">
            A calm workspace for your May 2027 CA Foundation attempt. Track coaching, self-study, practice and revision separately.
          </p>
        </div>
        <p className="text-body-sm text-secondary-on-container">CA Foundation · Papers 1-4 · <span className="tabular">400</span> Marks</p>
      </section>

      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div role="tablist" aria-label="Account" className="mb-6 grid grid-cols-2 rounded bg-surface-container p-1">
            {(["signin", "signup"] as Mode[]).map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => { setMode(m); setError(null); setNotice(null); }}
                className={cn("rounded py-2 text-body-md font-semibold transition-colors duration-120", mode === m ? "bg-surface-lowest shadow-sm" : "text-on-surface-variant")}>
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>
          <h2 className="text-headline-lg">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
          <form onSubmit={submit} noValidate className="mt-5 space-y-4">
            {mode === "signup" && (
              <label className="block text-label-md text-on-surface-variant">Full name
                <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
            )}
            <label className="block text-label-md text-on-surface-variant">Email address
              <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="block text-label-md text-on-surface-variant">Password
              <input className={field} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"} />
            </label>
            {error && <p role="alert" className="rounded bg-error-container p-3 text-body-sm text-error-on-container">{error}</p>}
            {notice && <p role="status" className="rounded bg-success-container p-3 text-body-sm text-success-on-container">{notice}</p>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</Button>
          </form>
        </div>
      </main>
    </div>
  );
}
