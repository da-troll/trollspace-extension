// Types reflect the actual DB shape (see database.service.ts) and public-api responses.

export interface Todo {
  id: string;
  user_id: string;
  name: string;
  description: string;
  content: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Snippet {
  id: string;
  user_id: string;
  name: string;
  description: string;
  code: string;
  language: string;
  created_at: string;
  updated_at: string;
}

export type SnippetLanguage =
  | "javascript"
  | "typescript"
  | "python"
  | "rust"
  | "go"
  | "java"
  | "csharp"
  | "php"
  | "ruby"
  | "sql"
  | "html"
  | "css"
  | "markdown"
  | "json"
  | "yaml"
  | "xml"
  | "shell"
  | "bash"
  | "other";

export interface CreateSnippetInput {
  name: string;
  description?: string;
  code: string;
  language?: SnippetLanguage;
  tags?: string[];
}

export interface CreateNuggetInput {
  name: string;
  description?: string;
  content: string;
}

export interface CreateIdeaInput {
  name: string;
  content: string;
}

export interface CreateTodoInput {
  name: string;
  description?: string;
  content?: string;
}

export interface UpdateTodoInput {
  name?: string;
  description?: string;
  content?: string;
}

export interface ImportRepoInput {
  url: string;
  name?: string;
  is_public?: boolean;
  force?: boolean;
}

export interface ImportToolInput {
  url: string;
  name?: string;
  description?: string;
  category?: string;
  rating?: number;
  force?: boolean;
}

export interface RepoCheckResponse {
  exists: boolean;
  repo?: {
    id: string;
    title: string;
    repo_url: string;
    created_at: string;
  };
}

export interface ToolCheckResponse {
  exists: boolean;
  tool?: {
    id: string;
    name: string;
    url: string;
    created_at: string;
  };
}

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: { timestamp?: string };
}

export interface ListResult<T> {
  count: number;
  items: T[];
}

export interface MarkdownInlineResponse {
  source: "inline";
  filename: string;
  markdown: string;
}

export interface MarkdownJobStartResponse {
  source: "llamaparse";
  filename: string;
  jobId: string;
  status: "pending";
}

export type MarkdownConvertResponse =
  | MarkdownInlineResponse
  | MarkdownJobStartResponse;

export interface MarkdownJobStatusResponse {
  jobId: string;
  status: "pending" | "success" | "error";
  markdown?: string;
  error?: string;
}

// Message passing (service worker <-> popup)
export interface ActiveTabContext {
  url: string;
  title: string;
  selection: string;
  isGithubRepo: boolean;
  githubRepoUrl: string | null;
}

export type CapturePageHtmlResponse =
  | { ok: true; html: string; title: string; url: string }
  | { ok: false; error: string };

export type ExtensionMessage =
  | { type: "GET_ACTIVE_TAB_CONTEXT" }
  | { type: "CAPTURE_ACTIVE_TAB_HTML" };
