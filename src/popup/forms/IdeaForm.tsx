import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input, Textarea } from "../components/ui";

export function IdeaForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [name, setName] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (tab.title && !name) setName(tab.title);
    if (tab.selection && !content) setContent(tab.selection);
  }, [tab.title, tab.selection, name, content]);

  const mutation = useMutation({
    mutationFn: () => api.createIdea({ name, content }),
    onSuccess,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name && content) mutation.mutate();
      }}
    >
      <Field label="Idea name">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="What's the idea?"
          autoFocus
          required
        />
      </Field>
      <Field label="Content">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe it…"
          rows={8}
          required
        />
      </Field>
      {mutation.error && (
        <div className="mb-2">
          <Banner variant="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Failed to save idea"}
          </Banner>
        </div>
      )}
      <Button type="submit" block disabled={!name || !content || mutation.isPending}>
        {mutation.isPending ? "Saving…" : "Save idea"}
      </Button>
    </form>
  );
}
