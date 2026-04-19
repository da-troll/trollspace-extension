// MV3 service worker.
// Responsibilities:
//   1. Respond to GET_ACTIVE_TAB_CONTEXT from the popup with URL/title/selection.
//   2. Fall back to opening the options page when no API key is configured.
// The global Ctrl/Cmd+Shift+L shortcut uses the `_execute_action` manifest
// command, which Chrome handles natively to open the popup — no JS needed.

import { buildTabContext } from "../lib/context";
import { getApiKey } from "../lib/storage";
import type { ActiveTabContext, ExtensionMessage } from "../lib/types";

async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  return tab ?? null;
}

async function getSelectionFromTab(tabId: number): Promise<string> {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => window.getSelection()?.toString() ?? "",
    });
    return results[0]?.result ?? "";
  } catch {
    // No access to this tab (e.g. chrome://, about:blank).
    return "";
  }
}

async function collectActiveTabContext(): Promise<ActiveTabContext> {
  const tab = await getActiveTab();
  if (!tab?.url || !tab.id) {
    return buildTabContext("", "", "");
  }
  const selection = await getSelectionFromTab(tab.id);
  return buildTabContext(tab.url, tab.title ?? "", selection);
}

chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message?.type === "GET_ACTIVE_TAB_CONTEXT") {
      collectActiveTabContext().then(sendResponse);
      return true; // keep the channel open for async response
    }
    return false;
  },
);

// Open options page on first install if no API key is set.
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    const key = await getApiKey();
    if (!key) {
      await chrome.runtime.openOptionsPage();
    }
  }
});
