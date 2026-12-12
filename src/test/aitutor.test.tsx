import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { ProgressProvider } from "@/context/ProgressContext";

function renderApp(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><DataProvider><ProgressProvider><App /></ProgressProvider></DataProvider></AuthProvider></MemoryRouter>);
}
const reply = (status: number, data: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data }) as Response;
afterEach(() => vi.unstubAllGlobals());

describe("AI tutor page", () => {
  it("falls back gracefully when AI is unavailable and the rest of the app still works", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(404, {})));
    renderApp("/ai-tutor");
    expect(await screen.findByText(/isn't available right now/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Study Library" })).toBeInTheDocument();
  });

  it("shows an AI-labelled reply and saves it as a note", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(reply(200, { available: true }))
      .mockResolvedValueOnce(reply(200, { text: "Depreciation spreads cost over useful life." }));
    vi.stubGlobal("fetch", fetchMock);
    renderApp("/ai-tutor");
    await user.type(await screen.findByPlaceholderText(/Ask about a concept/), "What is depreciation?");
    await user.click(screen.getByRole("button", { name: /Send/ }));
    expect(await screen.findByText("Depreciation spreads cost over useful life.")).toBeInTheDocument();
    expect(screen.getByText(/AI-generated · not official ICAI material/)).toBeInTheDocument();
    const sent = JSON.parse((fetchMock.mock.calls[1][1] as RequestInit).body as string);
    expect(sent.messages.at(-1).content).toBe("What is depreciation?");
    await user.click(screen.getByRole("button", { name: "Save as note" }));
    expect(await screen.findByText("Saved to My Notes")).toBeInTheDocument();
  });

  it("shows an error message but keeps the chat usable when a request fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(reply(200, { available: true }))
      .mockResolvedValueOnce(reply(502, { error: "ai_failed", message: "The AI service is busy." })));
    renderApp("/ai-tutor");
    await user.type(await screen.findByPlaceholderText(/Ask about a concept/), "Hi");
    await user.click(screen.getByRole("button", { name: /Send/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The AI service is busy.");
    expect(screen.getByPlaceholderText(/Ask about a concept/)).toBeEnabled();
  });
});
