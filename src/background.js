importScripts("settings.js");

// Keyboard shortcut: switches between the decluttered and the normal Gmail.
// It changes the settings of the Gmail account in the active tab.
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-declutter") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const account = gdSettings.accountFromTitle(tab?.title);
  const settings = await gdSettings.loadFor(account);
  settings.enabled = !settings.enabled;
  await gdSettings.saveFor(account, settings);
});
