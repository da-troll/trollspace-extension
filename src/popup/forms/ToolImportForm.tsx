import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input, Textarea } from "../components/ui";

export function ToolImportForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    if (tab.url) setUrl(tab.url);
    if (tab.title) setName(tab.title);
    if (tab.selection) setDescription(tab.selection);
  }, [tab.url, tab.title, tab.selection]);

  const validUrl = /^https?:\/\/.+\..+/.test(url.trim());

  const dupeCheck = useQuery({
    queryKey: ["tool-check", url.trim()],
    queryFn: () => api.checkTool(url.trim()),
    enabled: validUrl,
    retry: false,
    staleTime: 30_000,
  });

  const duplicate = dupeCheck.data?.exists ? dupeCheck.data.tool : null;

  const mutation = useMutation({
    mutationFn: () =>
      api.importTool({
        url,
        name: name || undefined,
        description: description,
        category: category || undefined,
        force: Boolean(duplicate),
      }),
    onSuccess,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (url) mutation.mutate();
      }}
    >
      <Field label="URL" hint="The server scrapes meta description automatically if left blank">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          autoFocus
          required
        />
      </Field>
      <Field label="Name (optional)">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Derived from URL/page title"
        />
      </Field>
      <Field label="Description (optional)">
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Auto-scraped if left empty"
        />
      </Field>
      <Field label="Category (optional)">
        <Input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Development, Design, …"
        />
      </Field>
      {duplicate && (
        <div className="mb-2">
          <Banner variant="warning">
            Already in Trollspace as &ldquo;{duplicate.name}&rdquo;
          </Banner>
        </div>
      )}
      {mutation.error && (
        <div className="mb-2">
          <Banner variant="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Import failed"}
          </Banner>
        </div>
      )}
      <Button
        type="submit"
        block
        variant={duplicate ? "secondary" : "primary"}
        disabled={!url || mutation.isPending}
      >
        {mutation.isPending
          ? "Importing…"
          : duplicate
            ? "Import anyway"
            : "Import tool"}
      </Button>
    </form>
  );
}
