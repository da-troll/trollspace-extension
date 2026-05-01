import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
import {
  clearApiKey,
  getApiKey,
  getBaseUrl,
  setApiKey,
  setBaseUrl,
} from "../lib/storage";
import { Banner, Button, Field, Input } from "../popup/components/ui";

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export function Options() {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [baseUrlInput, setBaseUrlInput] = useState("");
  const [hasExistingKey, setHasExistingKey] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    Promise.all([getApiKey(), getBaseUrl()]).then(([key, baseUrl]) => {
      setHasExistingKey(Boolean(key));
      setBaseUrlInput(baseUrl);
    });
  }, []);

  const save = async () => {
    setStatus({ kind: "saving" });
    try {
      if (apiKeyInput.trim()) {
        await setApiKey(apiKeyInput.trim());
      }
      if (baseUrlInput.trim()) {
        await setBaseUrl(baseUrlInput.trim());
      }
      await api.probe();
      setStatus({ kind: "success" });
      setHasExistingKey(true);
      setApiKeyInput("");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to validate API key";
      setStatus({ kind: "error", message: msg });
    }
  };

  const revoke = async () => {
    await clearApiKey();
    setHasExistingKey(false);
    setStatus({ kind: "idle" });
  };

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="max-w-lg mx-auto">
        <h1 className="text-lg font-semibold text-brand mb-4">
          Trollspace extension settings
        </h1>

        <div className="bg-bg-card rounded-lg border border-bg-border p-4 mb-4">
          <Field
            label="API key"
            hint="Generate at trollefsen.com → Settings → API Keys"
          >
            <Input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={
                hasExistingKey ? "•••••••• (leave blank to keep current)" : "troll_usr_…"
              }
            />
          </Field>

          <Field label="Base URL" hint="Override only if running against a non-prod API">
            <Input
              value={baseUrlInput}
              onChange={(e) => setBaseUrlInput(e.target.value)}
              placeholder="https://trollefsen.com/api/v1"
            />
          </Field>

          {status.kind === "success" && (
            <div className="mb-3">
              <Banner variant="success">
                API key validated and saved. You can now close this tab.
              </Banner>
            </div>
          )}
          {status.kind === "error" && (
            <div className="mb-3">
              <Banner variant="error">{status.message}</Banner>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button
              onClick={save}
              disabled={
                status.kind === "saving" ||
                (!apiKeyInput.trim() && !hasExistingKey)
              }
            >
              {status.kind === "saving" ? "Validating…" : "Validate"}
            </Button>
            {hasExistingKey && (
              <Button variant="secondary" onClick={revoke}>
                Clear saved key
              </Button>
            )}
          </div>
        </div>

        <div className="text-xs text-fg-subtle">
          <p className="mb-2 font-medium text-fg-muted">Keyboard shortcut</p>
          <p>
            <kbd className="px-1.5 py-0.5 bg-bg-card border border-bg-border rounded">
              Ctrl/Cmd+Shift+L
            </kbd>{" "}
            opens the popup. Pressing it again with the search bar focused
            triggers an auto-detected import for the current page (repo for
            GitHub, tool otherwise).
          </p>
        </div>
      </div>
    </div>
  );
}
