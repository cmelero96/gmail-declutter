const t = (key, ...subs) => chrome.i18n.getMessage(key, subs);

document.documentElement.lang = chrome.i18n.getUILanguage();
document.documentElement.dir = t("@@bidi_dir");
document.title = t("optionsTitle");
for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);

const list = document.querySelector("#searches");
const template = document.querySelector("#row");
const picker = document.querySelector("#account-picker");
const select = document.querySelector("#account");
const status = document.querySelector("#status");
const ALL_ACCOUNTS = "";

let account = null;
let settings;

function showStatus(key) {
  status.textContent = t(key);
  clearTimeout(showStatus.timer);
  showStatus.timer = setTimeout(() => (status.textContent = ""), 2000);
}

async function save() {
  await gdSettings.saveFor(account, settings);
  showStatus("optionsSaved");
}

function render() {
  list.replaceChildren(
    ...settings.quickSearches.map((search, index, all) => {
      const row = template.content.firstElementChild.cloneNode(true);
      const name = row.querySelector(".name");
      const query = row.querySelector(".query");
      name.value = search.name;
      name.placeholder = (search.nameKey && t(search.nameKey)) || t("optionsName");
      name.setAttribute("aria-label", t("optionsName"));
      query.value = search.query;
      query.placeholder = "is:unread";
      query.setAttribute("aria-label", t("optionsQuery"));

      // A typed name replaces the translated default name.
      name.addEventListener("change", () => {
        search.name = name.value.trim();
        if (search.name) delete search.nameKey;
        save();
      });
      query.addEventListener("change", () => {
        search.query = query.value.trim();
        save();
      });

      const move = (offset) => {
        all.splice(index + offset, 0, all.splice(index, 1)[0]);
        save();
        render();
      };
      const up = row.querySelector(".up");
      const down = row.querySelector(".down");
      const remove = row.querySelector(".remove");
      up.title = t("optionsUp");
      down.title = t("optionsDown");
      remove.title = t("optionsRemove");
      for (const button of [up, down, remove]) button.setAttribute("aria-label", button.title);
      up.disabled = index === 0;
      down.disabled = index === all.length - 1;
      up.addEventListener("click", () => move(-1));
      down.addEventListener("click", () => move(1));
      remove.addEventListener("click", () => {
        all.splice(index, 1);
        save();
        render();
      });
      return row;
    })
  );
}

document.querySelector("#add").addEventListener("click", () => {
  settings.quickSearches.push({ name: "", query: "" });
  render();
  list.lastElementChild.querySelector(".name").focus();
});

document.querySelector("#reset").addEventListener("click", () => {
  settings.quickSearches = JSON.parse(JSON.stringify(gdSettings.DEFAULTS.quickSearches));
  save();
  render();
});

select.addEventListener("change", async () => {
  account = select.value || null;
  settings = await gdSettings.loadFor(account);
  render();
});

async function init() {
  const { settings: shared, accounts } = await gdSettings.loadAll();
  const emails = Object.keys(accounts);
  if (emails.length) {
    picker.hidden = false;
    select.append(new Option(t("optionsAllAccounts"), ALL_ACCOUNTS), ...emails.map((email) => new Option(email, email)));
  }
  settings = shared;
  render();
}

init();
