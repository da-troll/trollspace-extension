import type { Todo } from "./types";

const KEYS = {
  apiKey: "trollspace.apiKey",
  baseUrl: "trollspace.baseUrl",
  todosCache: "trollspace.todosCache",
  lastSnippetType: "trollspace.lastSnippetType",
} as const;

export type SnippetSubType = "code" | "nugget" | "idea" | "todo" | "append";
const VALID_SNIPPET_TYPES: SnippetSubType[] = [
  "code",
  "nugget",
  "idea",
  "todo",
  "append",
];

const DEFAULT_BASE_URL = "https://api.trollefsen.com/v1";
const LEGACY_BASE_URL =
  "https://onyrysthhdjfhwxuezap.supabase.co/functions/v1/public-api/api/v1";
const TODOS_CACHE_TTL_MS = 60_000;

export async function getApiKey(): Promise<string | null> {
  const { [KEYS.apiKey]: key } = await chrome.storage.local.get(KEYS.apiKey);
  return typeof key === "string" && key.length > 0 ? key : null;
}

export async function setApiKey(key: string): Promise<void> {
  await chrome.storage.local.set({ [KEYS.apiKey]: key });
}

export async function clearApiKey(): Promise<void> {
  await chrome.storage.local.remove(KEYS.apiKey);
}

export async function getBaseUrl(): Promise<string> {
  const { [KEYS.baseUrl]: url } = await chrome.storage.local.get(KEYS.baseUrl);
  if (typeof url !== "string" || url.length === 0) return DEFAULT_BASE_URL;
  // Migrate users still pointing at the raw Supabase URL.
  if (url === LEGACY_BASE_URL) {
    await chrome.storage.local.set({ [KEYS.baseUrl]: DEFAULT_BASE_URL });
    return DEFAULT_BASE_URL;
  }
  return url;
}

export async function setBaseUrl(url: string): Promise<void> {
  await chrome.storage.local.set({ [KEYS.baseUrl]: url });
}

interface TodosCache {
  fetchedAt: number;
  todos: Todo[];
}

export async function getCachedTodos(): Promise<Todo[] | null> {
  const { [KEYS.todosCache]: cache } = await chrome.storage.session.get(
    KEYS.todosCache,
  );
  if (!cache || typeof cache !== "object") return null;
  const typed = cache as TodosCache;
  if (Date.now() - typed.fetchedAt > TODOS_CACHE_TTL_MS) return null;
  return typed.todos;
}

export async function setCachedTodos(todos: Todo[]): Promise<void> {
  const cache: TodosCache = { fetchedAt: Date.now(), todos };
  await chrome.storage.session.set({ [KEYS.todosCache]: cache });
}

export async function invalidateTodosCache(): Promise<void> {
  await chrome.storage.session.remove(KEYS.todosCache);
}

export async function getLastSnippetType(): Promise<SnippetSubType> {
  const { [KEYS.lastSnippetType]: t } = await chrome.storage.local.get(
    KEYS.lastSnippetType,
  );
  return VALID_SNIPPET_TYPES.includes(t as SnippetSubType)
    ? (t as SnippetSubType)
    : "code";
}

export async function setLastSnippetType(t: SnippetSubType): Promise<void> {
  await chrome.storage.local.set({ [KEYS.lastSnippetType]: t });
}
