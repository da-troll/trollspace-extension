import { useEffect, useState } from "react";
import { getApiKey } from "../../lib/storage";

export function useApiKey(): { apiKey: string | null; loading: boolean } {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getApiKey()
      .then((key) => {
        if (!cancelled) setApiKey(key);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      area: chrome.storage.AreaName,
    ) => {
      if (area === "local" && "trollspace.apiKey" in changes) {
        setApiKey(changes["trollspace.apiKey"].newValue ?? null);
      }
    };
    chrome.storage.onChanged.addListener(listener);

    return () => {
      cancelled = true;
      chrome.storage.onChanged.removeListener(listener);
    };
  }, []);

  return { apiKey, loading };
}
