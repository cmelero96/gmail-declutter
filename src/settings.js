// Settings shared by the Gmail script, the popup, the options page and the
// background worker. Guarded global, because a page can load this file twice.
globalThis.gdSettings ??= (() => {
  /** Hide options, each a class on <html> while it is on. */
  const HIDE_OPTIONS = [
    "important",
    "categoryBadges",
    "labelChips",
    "attachments",
    "unreadBold",
    "unreadCounts",
    "gemini",
    "sidePanel",
  ];

  /** A quick search without a name shows this translated name instead. */
  const DEFAULT_QUICK_SEARCHES = [{ name: "", nameKey: "searchMainUnread", query: "is:unread category:primary" }];

  const DEFAULTS = {
    enabled: true,
    focus: false,
    previews: "hide", // "hide" | "hover" | "show"
    important: true,
    categoryBadges: false,
    labelChips: false,
    attachments: false,
    unreadBold: false,
    unreadCounts: false,
    gemini: false,
    sidePanel: false,
    quickSearches: DEFAULT_QUICK_SEARCHES,
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  /** Fills missing keys with defaults and migrates the settings of version 1.x. */
  function normalize(stored, legacy = {}) {
    const settings = { ...clone(DEFAULTS), ...(stored ?? {}) };
    if (!stored) {
      if (legacy.hidePreview === false) settings.previews = "show";
      if (legacy.hideImportant === false) settings.important = false;
    }
    if (!Array.isArray(settings.quickSearches)) settings.quickSearches = clone(DEFAULT_QUICK_SEARCHES);
    return settings;
  }

  /** Reads everything: the shared settings and the per-account ones. */
  async function loadAll() {
    const data = await chrome.storage.sync.get(["settings", "accounts", "hidePreview", "hideImportant"]);
    return { settings: normalize(data.settings, data), accounts: data.accounts ?? {} };
  }

  /** The settings that apply to `account` (an email address, or null). */
  async function loadFor(account) {
    const { settings, accounts } = await loadAll();
    return account && accounts[account] ? normalize(accounts[account]) : settings;
  }

  /** Saves `settings` for `account` if it has its own settings, otherwise for all. */
  async function saveFor(account, settings) {
    const { accounts } = await loadAll();
    if (account && accounts[account]) {
      accounts[account] = settings;
      await chrome.storage.sync.set({ accounts });
    } else {
      await chrome.storage.sync.set({ settings });
    }
  }

  /** Gives `account` its own copy of the current settings, or removes it. */
  async function setSeparate(account, separate) {
    const { settings, accounts } = await loadAll();
    if (separate) accounts[account] = accounts[account] ?? clone(settings);
    else delete accounts[account];
    await chrome.storage.sync.set({ accounts });
  }

  /** The account email in a Gmail tab title, e.g. "Inbox (3) - name@example.com - Gmail". */
  function accountFromTitle(title) {
    return (title ?? "").match(/[^\s()]+@[^\s()]+\.[^\s()]+/)?.[0]?.toLowerCase() ?? null;
  }

  return { HIDE_OPTIONS, DEFAULTS, normalize, loadAll, loadFor, saveFor, setSeparate, accountFromTitle };
})();
