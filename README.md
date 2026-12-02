# Gmail declutter (Chrome extension)

Removes clutter from Gmail. Every option is a switch, so it hides only what annoys you.

## Features

**Hide, each with its own switch:**
- Message previews: hidden, shown only on the row under the mouse, or always shown
- "Important" markers
- "N new" badges on the category tabs (Promotions, Social, …)
- Label chips in the message list
- Attachment chips and paperclip icons in the message list
- Bold text of unread mail and of labels with unread mail
- Unread counters in the left menu and in the tab title
- The Gemini button
- The right side panel (Calendar, Keep, Tasks, add-ons)

**Focus mode:** one switch that hides all of the above at once.

**Quick searches:** buttons next to the Gmail search bar that run a Gmail search in one click, for example "Main unread" (`is:unread category:primary`). Add, rename, reorder and remove them in the options page.

**Keyboard shortcut:** `Alt+Shift+D` turns the decluttered view on and off. Change it in `chrome://extensions/shortcuts`.

**Per account:** if you use more than one Gmail account, the popup can give the current account its own settings.

The extension follows the browser language (44 languages) and the light or dark theme.

**Not included on purpose:** nudges ("Received 3 days ago. Reply?") and Google promotional banners. Their page structure changes too often for a reliable rule. Gmail has its own switch for nudges: Settings → See all settings → General → Nudges.

## Privacy

The extension works only on `mail.google.com`. It changes how Gmail looks and reads nothing from your emails. Your settings are saved with Chrome sync (`chrome.storage.sync`), so they follow you to your other computers. When an account has its own settings, its email address is the key of those settings in Chrome sync. Nothing is sent anywhere else, and there is no server or analytics.

## Development

Plain JavaScript, HTML and CSS. No build step.

```
src/                    the extension (load this folder in Chrome)
  manifest.json
  settings.js           shared defaults, storage and the 1.x migration
  content.css           all hiding rules, switched by classes on <html>
  content.js            sets the classes, quick search buttons, tab title
  background.js         keyboard shortcut
  popup.*               toolbar popup with the switches
  options.*             quick search editor
  _locales/             translations (generated)
  icons/                toolbar and store icons (generated)
assets/icon-master.svg  source of the icon
scripts/locales.mjs     source of all translations: `node scripts/locales.mjs`
scripts/build-icons.sh  renders the PNG icons (needs ImageMagick)
scripts/pack.sh         zips src/ into dist/ for the Chrome Web Store
scripts/lorem-ipsum-replacer.txt  helper to anonymize the inbox for screenshots
store/                  store listing text and images
```

To try it locally:

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `src` folder.
3. Reload the Gmail tab.

Gmail's class names (`tr.zA`, `.y2`, `.bsU`, …) are not public, but they have been stable for years. If an option stops working, check its selector in `src/content.css` first.

## Release

1. Increase `version` in `src/manifest.json`.
2. Run `scripts/pack.sh`.
3. Upload `dist/gmail-declutter-<version>.zip` in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) (Package → Upload new package), then submit for review.

## License

[MIT](LICENSE)
