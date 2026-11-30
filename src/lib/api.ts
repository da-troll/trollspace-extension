import { getApiKey, getBaseUrl } from "./storage";
import type {
  ApiEnvelope,
  CreateIdeaInput,
  CreateNuggetInput,
  CreateSnippetInput,
  CreateTodoInput,
  ImportRepoInput,
  ImportToolInput,
  ListResult,
  MarkdownConvertResponse,
  MarkdownJobStatusResponse,
  RepoCheckResponse,
  Todo,
  ToolCheckResponse,
  UpdateTodoInput,
} from "./types";

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit & { body?: BodyInit | null },
): Promise<T> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    throw new ApiError("API key not configured. Open extension options.", 401);
  }
  const baseUrl = await getBaseUrl();
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${baseUrl}${path}`, { ...init, headers });

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!isJson) {
    throw new ApiError(
      `Unexpected non-JSON response from ${baseUrl}${path} (status ${res.status}, ${contentType || "no content-type"}). Check that the base URL points to the API and not a static site.`,
      res.status,
    );
  }

  let envelope: ApiEnvelope<T> | null = null;
  try {
    envelope = (await res.json()) as ApiEnvelope<T>;
  } catch (err) {
    throw new ApiError(
      `Failed to parse JSON response: ${err instanceof Error ? err.message : String(err)}`,
      res.status,
    );
  }

  if (!res.ok || !envelope?.success) {
    const msg =
      envelope?.error ?? `Request failed (HTTP ${res.status}): malformed envelope`;
    throw new ApiError(msg, res.status);
  }

  return envelope.data as T;
}

export const api = {
  checkRepo: (url: string) =>
    request<RepoCheckResponse>(`/repos/check?url=${encodeURIComponent(url)}`),

  importRepo: (input: ImportRepoInput) =>
    request<unknown>("/repos/import", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  checkTool: (url: string) =>
    request<ToolCheckResponse>(`/tools/check?url=${encodeURIComponent(url)}`),

  importTool: (input: ImportToolInput) =>
    request<unknown>("/tools/import", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  createSnippet: (input: CreateSnippetInput) =>
    request<unknown>("/snippets", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  createNugget: (input: CreateNuggetInput) =>
    request<unknown>("/nuggets", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  createIdea: (input: CreateIdeaInput) =>
    request<unknown>("/ideas", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  createTodo: (input: CreateTodoInput) =>
    request<unknown>("/todos", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  listTodos: (limit = 50) =>
    request<ListResult<Todo>>(`/todos?limit=${limit}`),

  getTodo: (id: string) =>
    request<{ todo: Todo }>(`/todos/${id}`).then((r) => r.todo),

  updateTodo: (id: string, input: UpdateTodoInput) =>
    request<unknown>(`/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),

  /**
   * Read-modify-write append. updateTodo overwrites content, so we fetch first.
   * Returns the new content string after append.
   */
  appendTodoItem: async (id: string, text: string): Promise<string> => {
    const todo = await api.getTodo(id);
    const trimmed = todo.content.replace(/\s+$/, "");
    const newLine = `- [ ] ${text}`;
    const nextContent = trimmed.length > 0 ? `${trimmed}\n${newLine}` : newLine;
    await api.updateTodo(id, { content: nextContent });
    return nextContent;
  },

  convertMarkdown: (file: File): Promise<MarkdownConvertResponse> => {
    const form = new FormData();
    form.append("file", file);
    return request<MarkdownConvertResponse>("/markdown/convert", {
      method: "POST",
      body: form,
    });
  },

  getMarkdownJob: (jobId: string): Promise<MarkdownJobStatusResponse> =>
    request<MarkdownJobStatusResponse>(
      `/markdown/convert/${encodeURIComponent(jobId)}`,
    ),

  /** Probe: used by options page to validate a pasted key. */
  probe: async (): Promise<boolean> => {
    await request<unknown>("/snippets?limit=1");
    return true;
  },
};
