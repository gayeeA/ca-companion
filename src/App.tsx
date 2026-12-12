import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Subjects = lazy(() => import("@/pages/Subjects"));
const SubjectDetail = lazy(() => import("@/pages/SubjectDetail"));
const ChapterWorkspace = lazy(() => import("@/pages/ChapterWorkspace"));
const Planner = lazy(() => import("@/pages/Planner"));
const Revision = lazy(() => import("@/pages/Revision"));
const Practice = lazy(() => import("@/pages/Practice"));
const Notes = lazy(() => import("@/pages/Notes"));
const Mistakes = lazy(() => import("@/pages/Mistakes"));
const Mocks = lazy(() => import("@/pages/Mocks"));
const Progress = lazy(() => import("@/pages/Progress"));
const AiTutor = lazy(() => import("@/pages/AiTutor"));
const Library = lazy(() => import("@/pages/Library"));
const Settings = lazy(() => import("@/pages/Settings"));
const Login = lazy(() => import("@/pages/Login"));

const Loading = () => <p role="status" className="p-6 text-body-md text-on-surface-variant">Loading…</p>;

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/subjects/:paperId" element={<SubjectDetail />} />
              <Route path="/subjects/:paperId/:chapterId" element={<ChapterWorkspace />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/revision" element={<Revision />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/mistakes" element={<Mistakes />} />
              <Route path="/mocks" element={<Mocks />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/ai-tutor" element={<AiTutor />} />
              <Route path="/library" element={<Library />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
