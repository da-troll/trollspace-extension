import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input, Textarea } from "../components/ui";

export function NuggetForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (tab.title && !name) setName(tab.title);
    if (tab.selection && !content) setContent(tab.selection);
  }, [tab.title, tab.selection, name, content]);

  const mutation = useMutation({
    mutationFn: () =>
      api.createNugget({
        name,
        description: description || undefined,
        content,
      }),
    onSuccess,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name && content) mutation.mutate();
      }}
    >
      <Field label="Name">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nugget title"
          autoFocus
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
      <Field label="Content" hint="Markdown supported">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="# Heading..."
          rows={8}
          required
        />
      </Field>
      {mutation.error && (
        <div className="mb-2">
          <Banner variant="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Failed to save nugget"}
          </Banner>
        </div>
      )}
      <Button type="submit" block disabled={!name || !content || mutation.isPending}>
        {mutation.isPending ? "Saving…" : "Save nugget"}
      </Button>
    </form>
  );
}
