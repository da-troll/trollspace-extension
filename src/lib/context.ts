import type { ActiveTabContext } from "./types";

const GITHUB_REPO_PATTERN = /^https:\/\/github\.com\/([^/]+)\/([^/]+)(?:\/.*)?$/;

export function buildTabContext(
  url: string,
  title: string,
  selection: string,
): ActiveTabContext {
  const match = url.match(GITHUB_REPO_PATTERN);
  const isGithubRepo = Boolean(match);
  let githubRepoUrl: string | null = null;
  if (match) {
    const [, owner, repo] = match;
    githubRepoUrl = `https://github.com/${owner}/${repo.replace(/\.git$/, "")}`;
  }
  return { url, title, selection, isGithubRepo, githubRepoUrl };
}
