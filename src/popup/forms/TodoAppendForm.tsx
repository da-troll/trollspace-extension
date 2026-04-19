import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import {
  getCachedTodos,
  invalidateTodosCache,
  setCachedTodos,
} from "../../lib/storage";
import { Banner, Button, Field, Input } from "../components/ui";
import type { Todo } from "../../lib/types";

export function TodoAppendForm({ onSuccess }: { onSuccess: () => void }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Todo | null>(null);
  const [item, setItem] = useState("");
  const newItemRef = useRef<HTMLInputElement | null>(null);

  const todosQuery = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const cached = await getCachedTodos();
      if (cached) return cached;
      const result = await api.listTodos(50);
      await setCachedTodos(result.items);
      return result.items;
    },
    staleTime: 60_000,
  });

  const filtered = useMemo(() => {
    const list = todosQuery.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.description ?? "").toLowerCase().includes(q),
    );
  }, [todosQuery.data, search]);

  useEffect(() => {
    if (selected) {
      newItemRef.current?.focus();
    }
  }, [selected]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("No todo selected");
      return api.appendTodoItem(selected.id, item);
    },
    onSuccess: async () => {
      await invalidateTodosCache();
      onSuccess();
    },
  });

  return (
    <div>
      {!selected ? (
        <>
          <Field
            label="Pick a todo"
            hint={
              todosQuery.isFetching && !todosQuery.data
                ? "Loading your todos…"
                : `${filtered.length} result${filtered.length === 1 ? "" : "s"}`
            }
          >
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search todos…"
              autoFocus
            />
          </Field>

          {todosQuery.error && (
            <div className="mb-2">
              <Banner variant="error">
                {todosQuery.error instanceof ApiError
                  ? todosQuery.error.message
                  : "Failed to load todos"}
              </Banner>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto rounded-md border border-bg-border bg-bg-card">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-xs text-fg-subtle text-center">
                {todosQuery.isFetching ? "Loading…" : "No todos found"}
              </div>
            ) : (
              filtered.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelected(t)}
                  className="w-full text-left px-3 py-2 hover:bg-bg-border border-b border-bg-border last:border-b-0 focus:outline-none focus:bg-bg-border"
                >
                  <div className="text-fg text-xs font-medium truncate">
                    {t.name}
                  </div>
                  {t.description && (
                    <div className="text-fg-subtle text-[11px] truncate">
                      {t.description}
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (item.trim()) mutation.mutate();
          }}
        >
          <div className="mb-3 flex items-center justify-between text-xs">
            <div>
              <div className="text-fg-muted">Appending to</div>
              <div className="text-fg font-medium truncate">{selected.name}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setItem("");
              }}
              className="text-brand hover:underline"
            >
              Change
            </button>
          </div>
          <Field label="New checklist item">
            <Input
              ref={newItemRef}
              value={item}
              onChange={(e) => setItem(e.target.value)}
              placeholder="What needs doing?"
              required
            />
          </Field>
          {mutation.error && (
            <div className="mb-2">
              <Banner variant="error">
                {mutation.error instanceof ApiError
                  ? mutation.error.message
                  : "Failed to append item"}
              </Banner>
            </div>
          )}
          <Button type="submit" block disabled={!item.trim() || mutation.isPending}>
            {mutation.isPending ? "Appending…" : "Append item"}
          </Button>
        </form>
      )}
    </div>
  );
}
