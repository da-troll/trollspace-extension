import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { invalidateTodosCache } from "../../lib/storage";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input, Textarea } from "../components/ui";

export function TodoForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState("");

  useEffect(() => {
    if (tab.title && !name) setName(tab.title);
  }, [tab.title, name]);

  const mutation = useMutation({
    mutationFn: async () => {
      const content = items
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => (line.startsWith("- [") ? line : `- [ ] ${line}`))
        .join("\n");
      return api.createTodo({
        name,
        description: description || undefined,
        content: content || undefined,
      });
    },
    onSuccess: async () => {
      await invalidateTodosCache();
      onSuccess();
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name) mutation.mutate();
      }}
    >
      <Field label="Todo name">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Weekend project"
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
      <Field label="Initial items (optional)" hint="One per line — checklist bullets added automatically">
        <Textarea
          value={items}
          onChange={(e) => setItems(e.target.value)}
          placeholder={"Research competitors\nSketch wireframes\nWrite brief"}
          rows={6}
        />
      </Field>
      {mutation.error && (
        <div className="mb-2">
          <Banner variant="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Failed to create todo"}
          </Banner>
        </div>
      )}
      <Button type="submit" block disabled={!name || mutation.isPending}>
        {mutation.isPending ? "Saving…" : "Create todo"}
      </Button>
    </form>
  );
}
