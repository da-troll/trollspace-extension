import { useEffect, useState } from "react";
import type { ActiveTabContext, ExtensionMessage } from "../../lib/types";

const EMPTY: ActiveTabContext = {
  url: "",
  title: "",
  selection: "",
  isGithubRepo: false,
  githubRepoUrl: null,
};

export function useActiveTab(): ActiveTabContext {
  const [ctx, setCtx] = useState<ActiveTabContext>(EMPTY);

  useEffect(() => {
    const message: ExtensionMessage = { type: "GET_ACTIVE_TAB_CONTEXT" };
    chrome.runtime
      .sendMessage(message)
      .then((response: ActiveTabContext | undefined) => {
        if (response) setCtx(response);
      })
      .catch(() => {
        // Service worker may be asleep; keep empty context.
      });
  }, []);

  return ctx;
}
