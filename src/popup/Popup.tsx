import { useEffect, useState, useRef, useCallback } from "react";
import { useActiveTab } from "./hooks/useActiveTab";
import { useApiKey } from "./hooks/useApiKey";
import { useCaptureShortcut } from "./hooks/useShortcut";
import { Banner, Button } from "./components/ui";
import { RepoImportForm } from "./forms/RepoImportForm";
import { ToolImportForm } from "./forms/ToolImportForm";
import { SnippetForm } from "./forms/SnippetForm";
import { NuggetForm } from "./forms/NuggetForm";
import { IdeaForm } from "./forms/IdeaForm";
import { TodoForm } from "./forms/TodoForm";
import { TodoAppendForm } from "./forms/TodoAppendForm";

type TabId =
  | "repo"
  | "tool"
  | "snippet"
  | "nugget"
  | "idea"
  | "todo"
  | "append";

const TABS: { id: TabId; label: string }[] = [
  { id: "repo", label: "Repo" },
  { id: "tool", label: "Tool" },
  { id: "snippet", label: "Snippet" },
  { id: "nugget", label: "Nugget" },
  { id: "idea", label: "Idea" },
  { id: "todo", label: "Todo" },
  { id: "append", label: "Append" },
];

export function Popup() {
  const { apiKey, loading } = useApiKey();
  const tab = useActiveTab();
  const [active, setActive] = useState<TabId>("tool");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  // Auto-detect initial tab based on current page context
  useEffect(() => {
    if (tab.isGithubRepo) setActive("repo");
  }, [tab.isGithubRepo]);

  // Auto-focus the action-bar search on mount
  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  // Dual-action shortcut: Ctrl/Cmd+Shift+L
  // If action bar is focused → switch to auto-detected import mode
  // Otherwise → focus the action bar
  const handleShortcut = useCallback(() => {
    const isSearchFocused = document.activeElement === searchRef.current;
    if (isSearchFocused) {
      setActive(tab.isGithubRepo ? "repo" : "tool");
    } else {
      searchRef.current?.focus();
    }
  }, [tab.isGithubRepo]);
  useCaptureShortcut(handleShortcut);

  const onSuccess = (label: string) => () => {
    setSuccessMsg(`${label} saved to Trollspace`);
    setTimeout(() => setSuccessMsg(null), 2000);
  };

  if (loading) {
    return <div className="p-4 text-fg-subtle">Loading…</div>;
  }

  if (!apiKey) {
    return (
      <div className="p-4">
        <div className="mb-3 text-sm text-fg">
          No API key configured.
        </div>
        <div className="mb-3 text-xs text-fg-muted">
          Generate one at{" "}
          <span className="text-brand">trollefsen.com → Settings → API Keys</span>{" "}
          and paste it into the extension options.
        </div>
        <Button block onClick={() => chrome.runtime.openOptionsPage()}>
          Open options
        </Button>
      </div>
    );
  }

  return (
    <div className="w-[380px] flex flex-col max-h-[600px]">
      <header className="px-3 pt-3 pb-2 border-b border-bg-border flex-shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <img src="/public/icons/32.png" alt="" className="w-5 h-5" />
          <div className="text-sm font-semibold text-fg">Trollspace</div>
          <button
            onClick={() => chrome.runtime.openOptionsPage()}
            className="ml-auto text-xs text-fg-subtle hover:text-fg"
            title="Options"
          >
            ⚙
          </button>
        </div>
        <input
          ref={searchRef}
          type="text"
          placeholder="⌘⇧L again → import current page…"
          className="w-full px-2.5 py-1.5 rounded-md bg-bg-card border border-bg-border text-fg placeholder:text-fg-subtle text-xs focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/50"
          readOnly
        />
      </header>

      <nav className="flex overflow-x-auto border-b border-bg-border px-1 flex-shrink-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={
              "px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors " +
              (active === t.id
                ? "text-brand border-b-2 border-brand"
                : "text-fg-muted hover:text-fg")
            }
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="flex-1 overflow-y-auto p-3">
        {successMsg && (
          <div className="mb-3">
            <Banner variant="success">{successMsg}</Banner>
          </div>
        )}
        {active === "repo" && <RepoImportForm onSuccess={onSuccess("Repo")} />}
        {active === "tool" && <ToolImportForm onSuccess={onSuccess("Tool")} />}
        {active === "snippet" && <SnippetForm onSuccess={onSuccess("Snippet")} />}
        {active === "nugget" && <NuggetForm onSuccess={onSuccess("Nugget")} />}
        {active === "idea" && <IdeaForm onSuccess={onSuccess("Idea")} />}
        {active === "todo" && <TodoForm onSuccess={onSuccess("Todo")} />}
        {active === "append" && (
          <TodoAppendForm onSuccess={onSuccess("Item appended")} />
        )}
      </main>
    </div>
  );
}
