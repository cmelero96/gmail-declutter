(() => {
  if (globalThis.gdContentLoaded) return;
  globalThis.gdContentLoaded = true;

  const { HIDE_OPTIONS, DEFAULTS, loadFor, accountFromTitle } = gdSettings;
  const root = document.documentElement;
  const t = (key) => chrome.i18n.getMessage(key);
  const SEARCH_FORM = "#aso_search_form_anchor";
  const TITLE_COUNT = /\s*\(\d[\d.,\s]*\)/;

  let settings = DEFAULTS;
  let account = null;

  // --- Classes on <html> ---

  function applyClasses() {
    const hideAll = settings.focus;
    root.classList.toggle("gd-on", settings.enabled);
    root.classList.toggle("gd-previews-hide", hideAll || settings.previews === "hide");
    root.classList.toggle("gd-previews-hover", !hideAll && settings.previews === "hover");
    for (const option of HIDE_OPTIONS) root.classList.toggle(`gd-${option}`, hideAll || settings[option]);
  }

  const isOn = (option) => settings.enabled && root.classList.contains(`gd-${option}`);

  // The stylesheet is in place before Gmail draws anything; these classes make
  // the default options work before the stored settings arrive.
  applyClasses();

  // --- Unread count in the tab title ---

  function cleanTitle() {
    if (!isOn("unreadCounts") || !TITLE_COUNT.test(document.title)) return;
    document.title = document.title.replace(TITLE_COUNT, "");
  }

  // --- "N new" badges on the category tabs ---

  // A badge is a leaf element inside a tab whose whole text is a number and a
  // word ("6 new", "6 nuevos"). Its classes are not stable, so it is found by
  // its shape, and only inside the few tab elements.
  function markTabBadges() {
    if (!isOn("categoryBadges")) return;
    for (const el of document.querySelectorAll("[role='tab'] *:not(.gd-tab-badge)")) {
      if (el.childElementCount === 0 && /^\d[\d.,]*\s+\p{L}+$/u.test(el.textContent.trim())) {
        el.classList.add("gd-tab-badge");
      }
    }
  }

  // --- Quick search chips ---

  function currentQuery() {
    const match = location.hash.match(/^#search\/([^/]*)/);
    return match ? decodeURIComponent(match[1].replace(/\+/g, " ")).trim() : null;
  }

  function searchHash(query) {
    return `#search/${encodeURIComponent(query.trim()).replace(/%20/g, "+")}`;
  }

  function renderChips() {
    const form = document.querySelector(SEARCH_FORM);
    const row = form?.parentElement;
    if (!row) return;
    let chips = row.querySelector(":scope > .gd-chips");
    const searches = settings.enabled ? settings.quickSearches.filter((s) => s.query?.trim()) : [];
    if (!searches.length) {
      chips?.remove();
      row.classList.remove("gd-search-row");
      return;
    }
    if (!chips) {
      chips = document.createElement("div");
      chips.className = "gd-chips";
      row.append(chips);
    }
    row.classList.add("gd-search-row");

    const active = currentQuery();
    const signature = JSON.stringify([searches, active]);
    if (chips.dataset.signature === signature) return;
    chips.dataset.signature = signature;
    chips.replaceChildren(
      ...searches.map((search) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "gd-chip";
        chip.textContent = search.name || (search.nameKey && t(search.nameKey)) || search.query;
        chip.title = search.query;
        chip.setAttribute("aria-pressed", String(active === search.query.trim()));
        chip.addEventListener("click", () => {
          location.hash = searchHash(search.query);
        });
        return chip;
      })
    );
  }

  // --- Keeping up with Gmail ---

  // Gmail redraws parts of the page all the time. The checks below are cheap
  // and run at most once per frame.
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      renderChips();
      markTabBadges();
      cleanTitle();
    });
  }

  async function refresh() {
    account = accountFromTitle(document.title) ?? account;
    settings = await loadFor(account);
    applyClasses();
    if (!isOn("categoryBadges")) {
      for (const el of document.querySelectorAll(".gd-tab-badge")) el.classList.remove("gd-tab-badge");
    }
    schedule();
  }

  function start() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    // The title holds the account email, and Gmail rewrites it with each new count.
    const title = document.querySelector("title");
    if (title) {
      new MutationObserver(() => {
        const next = accountFromTitle(document.title);
        if (next && next !== account) refresh();
        else schedule();
      }).observe(title, { childList: true, characterData: true, subtree: true });
    }
    addEventListener("hashchange", schedule);
    refresh();
  }

  chrome.storage.onChanged.addListener((_changes, area) => area === "sync" && refresh());

  if (document.body) start();
  else addEventListener("DOMContentLoaded", start, { once: true });
})();
