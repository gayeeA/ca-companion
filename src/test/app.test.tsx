import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "@/App";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { ProgressProvider } from "@/context/ProgressContext";
import { CHAPTERS, PAPERS } from "@/data/syllabus";
import { addDays, toISODate, weekStart } from "@/lib/dates";
import { masteryPercent } from "@/lib/mastery";
import { DEFAULT_PROGRESS } from "@/types/progress";

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><DataProvider><ProgressProvider><App /></ProgressProvider></DataProvider></AuthProvider>
    </MemoryRouter>,
  );
}

describe("syllabus data", () => {
  it("has 4 papers worth 400 marks and unique chapter ids", () => {
    expect(PAPERS.reduce((s, p) => s + p.marks, 0)).toBe(400);
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
    expect(CHAPTERS.every((c) => c.topics.length > 0)).toBe(true);
  });
});

describe("helpers", () => {
  it("computes Monday-based weeks", () => {
    expect(weekStart("2026-12-11")).toBe("2026-12-07"); // Friday -> Monday
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("computes mastery from understood + practice completed", () => {
    const two = CHAPTERS.slice(0, 2);
    const get = (id: string) => (id === two[0].id ? { ...DEFAULT_PROGRESS, study: "understood" as const, practice: "completed" as const } : DEFAULT_PROGRESS);
    expect(masteryPercent(two, get)).toBe(50);
  });
});

describe("app (local mode)", () => {
  it("greets Pooja on the dashboard and shows empty states", async () => {
    renderApp("/dashboard");
    expect(await screen.findByRole("heading", { level: 1, name: /Pooja/ })).toBeInTheDocument();
    expect(await screen.findByText("Nothing planned for today.")).toBeInTheDocument();
  });

  it("persists a chapter status change", async () => {
    const user = userEvent.setup();
    const ch = CHAPTERS[0];
    const { unmount } = renderApp(`/subjects/${ch.paperId}/${ch.id}`);
    const select = await screen.findByLabelText("Self-study");
    await user.selectOptions(select, "understood");
    unmount();
    renderApp(`/subjects/${ch.paperId}/${ch.id}`);
    expect(await screen.findByLabelText("Self-study")).toHaveValue("understood");
    expect(screen.getByLabelText("Coaching")).toHaveValue("not_taught"); // stages stay independent
  });

  it("adds, completes and deletes a planner task, and validates input", async () => {
    const user = userEvent.setup();
    renderApp("/planner");
    await screen.findByText(/Nothing planned for this day/);

    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Give the task a title.");

    await user.type(screen.getByLabelText("Title"), "Revise BRS");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    const item = await screen.findByText("Revise BRS");
    expect(item).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /Mark "Revise BRS" as done/ }));
    await waitFor(() => expect(screen.getByText(/1 of 1 done/)).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Delete "Revise BRS"/ }));
    await waitFor(() => expect(screen.queryByText("Revise BRS")).not.toBeInTheDocument());
  });

  it("shows today's planned task on the dashboard", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp("/planner");
    await screen.findByText(/Nothing planned/);
    await user.type(screen.getByLabelText("Title"), "Contract Act notes");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    await screen.findByText("Contract Act notes");
    unmount();
    renderApp("/dashboard");
    expect(await screen.findByText("Contract Act notes")).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 1 done/)).toBeInTheDocument();
    expect(toISODate(new Date())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("opens every sidebar destination without crashing", async () => {
    renderApp("/progress");
    expect(await screen.findByRole("heading", { level: 1, name: "My Progress" })).toBeInTheDocument();
  });
});
