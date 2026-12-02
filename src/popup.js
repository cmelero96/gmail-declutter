const t = (key, ...subs) => chrome.i18n.getMessage(key, subs);

document.documentElement.lang = chrome.i18n.getUILanguage();
document.documentElement.dir = t("@@bidi_dir");
for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);

const enabled = document.querySelector("#enabled");
const focus = document.querySelector("#focus");
const options = document.querySelector("#options");
const previews = [...document.querySelectorAll("input[name='previews']")];
const checks = [...document.querySelectorAll("input[data-option]")];
const accountRow = document.querySelector("#account-row");
const separate = document.querySelector("#separate");

let account = null;
let settings;

function render() {
  enabled.checked = settings.enabled;
  focus.checked = settings.focus;
  focus.disabled = !settings.enabled;
  // Focus mode hides everything, so the single options do not apply then.
  options.disabled = !settings.enabled || settings.focus;
  for (const radio of previews) radio.checked = radio.value === settings.previews;
  for (const box of checks) box.checked = Boolean(settings[box.dataset.option]);
}

async function save() {
  await gdSettings.saveFor(account, settings);
  render();
}

enabled.addEventListener("change", () => {
  settings.enabled = enabled.checked;
  save();
});
focus.addEventListener("change", () => {
  settings.focus = focus.checked;
  save();
});
for (const radio of previews) {
  radio.addEventListener("change", () => {
    settings.previews = radio.value;
    save();
  });
}
for (const box of checks) {
  box.addEventListener("change", () => {
    settings[box.dataset.option] = box.checked;
    save();
  });
}
separate.addEventListener("change", async () => {
  await gdSettings.setSeparate(account, separate.checked);
  settings = await gdSettings.loadFor(account);
  render();
});
document.querySelector("#open-options").addEventListener("click", () => chrome.runtime.openOptionsPage());

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  // The title is readable only for Gmail tabs (the extension's only site).
  account = gdSettings.accountFromTitle(tab?.title);
  if (account) {
    const { accounts } = await gdSettings.loadAll();
    accountRow.hidden = false;
    document.querySelector("#account-label").textContent = t("popupSeparate", account);
    separate.checked = Boolean(accounts[account]);
  }
  settings = await gdSettings.loadFor(account);
  render();

  const [command] = (await chrome.commands.getAll()).filter((c) => c.name === "toggle-declutter");
  const shortcut = document.querySelector("#shortcut");
  if (command?.shortcut) {
    const key = document.createElement("kbd");
    key.textContent = command.shortcut;
    const [before, after] = t("popupShortcut").split("{key}");
    shortcut.append(before ?? "", key, after ?? "");
  }
}

init();
