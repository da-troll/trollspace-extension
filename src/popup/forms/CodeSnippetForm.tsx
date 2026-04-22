import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input, Select, Textarea } from "../components/ui";
import type { SnippetLanguage } from "../../lib/types";

const LANGUAGES: SnippetLanguage[] = [
  "other",
  "javascript",
  "typescript",
  "python",
  "rust",
  "go",
  "java",
  "csharp",
  "php",
  "ruby",
  "sql",
  "html",
  "css",
  "markdown",
  "json",
  "yaml",
  "xml",
  "shell",
  "bash",
];

export function CodeSnippetForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<SnippetLanguage>("other");
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    if (tab.title && !name) setName(tab.title);
    if (tab.selection && !code) setCode(tab.selection);
  }, [tab.title, tab.selection, name, code]);

  const mutation = useMutation({
    mutationFn: () => {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      return api.createSnippet({
        name,
        description: description || undefined,
        code,
        language,
        tags: tags.length ? tags : undefined,
      });
    },
    onSuccess,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name && code) mutation.mutate();
      }}
    >
      <Field label="Name">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Snippet name"
          autoFocus
          required
        />
      </Field>
      <Field label="Language">
        <Select
          value={language}
          onChange={(e) => setLanguage(e.target.value as SnippetLanguage)}
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Code">
        <Textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste or type code"
          rows={6}
          required
        />
      </Field>
      <Field label="Description (optional)">
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
        />
      </Field>
      <Field label="Tags (optional)" hint="Comma-separated">
        <Input
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="react, hooks"
        />
      </Field>
      {mutation.error && (
        <div className="mb-2">
          <Banner variant="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Failed to create snippet"}
          </Banner>
        </div>
      )}
      <Button type="submit" block disabled={!name || !code || mutation.isPending}>
        {mutation.isPending ? "Saving…" : "Save snippet"}
      </Button>
    </form>
  );
}
