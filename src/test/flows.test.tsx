import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { ProgressProvider } from "@/context/ProgressContext";

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><DataProvider><ProgressProvider><App /></ProgressProvider></DataProvider></AuthProvider>
    </MemoryRouter>,
  );
}

describe("Milestone 4 flows", () => {
  it("creates, edits and saves a note", async () => {
    const user = userEvent.setup();
    renderApp("/notes");
    await user.click(await screen.findByRole("button", { name: /New note/ }));
    const title = await screen.findByLabelText("Title");
    await user.clear(title);
    await user.type(title, "BRS rules");
    await user.click(screen.getByRole("button", { name: "Save note" }));
    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    expect(screen.getAllByText("BRS rules").length).toBeGreaterThan(0);
  });

  it("validates and saves a YouTube resource with an embed option", async () => {
    const user = userEvent.setup();
    renderApp("/library");
    await user.type(await screen.findByLabelText("Link"), "ftp://nope");
    await user.type(screen.getByLabelText("Title"), "Depreciation lecture");
    await user.click(screen.getByRole("button", { name: "Save resource" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/http/);

    await user.clear(screen.getByLabelText("Link"));
    await user.type(screen.getByLabelText("Link"), "https://youtu.be/dQw4w9WgXcQ");
    await user.click(screen.getByRole("button", { name: "Save resource" }));
    expect(await screen.findByRole("heading", { name: "Depreciation lecture" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Watch here/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /to favourites/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Remove .* from favourites/ })).toBeInTheDocument());
  });

  it("adds a flashcard and schedules it after review", async () => {
    const user = userEvent.setup();
    renderApp("/revision");
    await user.click(await screen.findByRole("tab", { name: /Cards/ }));
    await user.type(screen.getByLabelText(/Front/), "What is going concern?");
    await user.type(screen.getByLabelText(/Back/), "The business will continue operating.");
    await user.click(screen.getByRole("button", { name: "Add card" }));
    await screen.findByText("What is going concern?");
    await user.click(screen.getByRole("tab", { name: /Review/ }));
    expect(await screen.findByText(/1 card due/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    await user.click(screen.getByRole("button", { name: "Good" }));
    expect(await screen.findByText(/All caught up/)).toBeInTheDocument();
  });
});

describe("Milestone 5 flows", () => {
  it("records a wrong answer, then lists it in the Mistake Notebook", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp("/practice");
    await user.selectOptions(await screen.findByLabelText("Chapter"), "Depreciation and Amortization");
    const first = (await screen.findAllByText("Check answer"))[0];
    await user.click(screen.getAllByLabelText("₹20,000")[0]); // wrong for the SLM question
    await user.click(first);
    expect(await screen.findByText(/Not quite/)).toBeInTheDocument();
    unmount();

    renderApp("/mistakes");
    expect(await screen.findByText(/wrong attempt/)).toBeInTheDocument();
    expect(screen.getByText(/Correct answer:/)).toBeInTheDocument();
  });

  it("self-assesses a descriptive question", async () => {
    const user = userEvent.setup();
    renderApp("/practice");
    await user.selectOptions(await screen.findByLabelText("Question type"), "descriptive");
    await user.click((await screen.findAllByRole("button", { name: "Show key points" }))[0]);
    await user.click(screen.getByRole("button", { name: "Save self-assessment" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/between 0 and/);
    await user.type(screen.getByLabelText(/Marks you give yourself/), "3");
    await user.click(screen.getByRole("button", { name: "Save self-assessment" }));
    expect(await screen.findByText(/You scored yourself 3/)).toBeInTheDocument();
  });

  it("imports a CSV through the Practice Zone panel", async () => {
    const user = userEvent.setup();
    renderApp("/practice");
    await user.click(await screen.findByRole("button", { name: "Import questions" }));
    const csv = "chapter_id,kind,body,option_a,option_b,correct\naccounting-1,mcq,Imported test question?,Yes,No,A\n";
    await user.upload(screen.getByLabelText("Choose a CSV or JSON file"), new File([csv], "q.csv", { type: "text/csv" }));
    await user.click(await screen.findByRole("button", { name: /Import 1 valid/ }));
    expect(await screen.findByText(/Imported 1 of 1/)).toBeInTheDocument();
    expect(await screen.findByText("Imported test question?")).toBeInTheDocument();
  });

  it("runs a mock exam end to end and stores the result", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderApp("/mocks");
    const n = await screen.findByLabelText("Questions");
    await user.clear(n);
    await user.type(n, "3");
    await user.click(screen.getByRole("button", { name: "Start exam" }));
    expect(await screen.findByRole("timer")).toBeInTheDocument();
    await user.click(screen.getAllByRole("radio")[0]);
    await user.click(screen.getByRole("button", { name: "Mark for review" }));
    await user.click(screen.getByRole("button", { name: "Submit exam" }));
    expect(await screen.findByText("Percentage")).toBeInTheDocument();
    expect(screen.getAllByText("Unanswered")[0].nextSibling).toHaveTextContent("2");
    await user.click(screen.getByRole("button", { name: "Back to mock exams" }));
    expect(await screen.findByText(/Paper mock|mock \(3 Q\)/)).toBeInTheDocument();
  });

  it("rejects an impossible mock configuration", async () => {
    const user = userEvent.setup();
    renderApp("/mocks");
    const n = await screen.findByLabelText("Questions");
    await user.clear(n);
    await user.type(n, "99");
    await user.click(screen.getByRole("button", { name: "Start exam" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/between 1 and/);
  });
});
