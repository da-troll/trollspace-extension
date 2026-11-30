import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "../../lib/api";
import { useActiveTab } from "../hooks/useActiveTab";
import { Banner, Button, Field, Input } from "../components/ui";

export function RepoImportForm({ onSuccess }: { onSuccess: () => void }) {
  const tab = useActiveTab();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    if (tab.isGithubRepo && tab.githubRepoUrl) setUrl(tab.githubRepoUrl);
  }, [tab.isGithubRepo, tab.githubRepoUrl]);

  const validGithub = /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(url);

  const dupeCheck = useQuery({
    queryKey: ["repo-check", url.trim()],
    queryFn: () => api.checkRepo(url.trim()),
    enabled: validGithub,
    retry: false,
    staleTime: 30_000,
  });

  const duplicate = dupeCheck.data?.exists ? dupeCheck.data.repo : null;

  const getDefaultRepoName = (githubUrl: string): string | undefined => {
    const match = githubUrl
      .trim()
      .match(/^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/|$)/i);
    if (!match) return undefined;
    return `${match[1]}/${match[2]}`;
  };

  const resolvedName =
    name.trim() || getDefaultRepoName(url) || undefined;

  const mutation = useMutation({
    mutationFn: () =>
      api.importRepo({
        url,
        name: resolvedName,
        is_public: isPublic,
        force: Boolean(duplicate),
      }),
    onSuccess,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (validGithub) mutation.mutate();
      }}
    >
      <Field label="GitHub URL" hint={validGithub ? undefined : "Expected: https://github.com/owner/repo"}>
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/owner/repo"
          autoFocus
          required
        />
      </Field>
      <Field label="Name (optional)">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Defaults to owner/repo"
        />
      </Field>
      <label className="flex items-center gap-2 mb-3 text-xs text-fg-muted">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="accent-brand"
        />
        Public repository
      </label>
      {duplicate && (
        <div className="mb-2">
          <Banner variant="warning">
            Already in Trollspace as &ldquo;{duplicate.title}&rdquo;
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
        disabled={!validGithub || mutation.isPending}
      >
        {mutation.isPending
          ? "Importing…"
          : duplicate
            ? "Import anyway"
            : "Import repo"}
      </Button>
    </form>
  );
}
