# Chrome Web Store listing (version 2.0)

The name and the short description come from `src/_locales/*/messages.json`.

**Do not** add a list of brand names or a "not affiliated with …" line: the store rejects that as keyword spam.

## Description (English)

```
Make Gmail calm. Hide only what distracts you, and reach the emails that matter in one click.

HIDE WHAT YOU DO NOT NEED (each option has its own switch)
• Message previews: hide them, or show them only on the row under the mouse
• "Important" markers
• "New" badges on the category tabs
• Label chips and attachment chips in the message list
• Bold text of unread mail
• Unread counters in the menu and in the tab title
• The Gemini button
• The right side panel

FOCUS MODE
One switch hides all of it at once. Alt+Shift+D turns the decluttered view on and off.

QUICK SEARCHES
Buttons next to the search bar run your favorite searches in one click, for example "Main unread" (is:unread category:primary). Add, rename and reorder them in the options.

MORE
• Separate settings for each of your Gmail accounts
• Follows Gmail's light and dark themes
• Available in 44 languages

PRIVACY
The extension only changes how Gmail looks. It reads nothing from your emails, has no server and no analytics. Your settings are saved with Chrome sync.

Open source: https://github.com/cmelero96/gmail-declutter
```

## Privacy practices

**Single purpose:**
```
Make the Gmail interface less cluttered: hide distracting elements that the user chooses, and add one-click buttons for the user's own Gmail searches.
```

**Permission justifications:**

| Permission | Justification |
|---|---|
| `storage` | Saves the user's switches and quick searches with Chrome sync. |
| Host permission `https://mail.google.com/*` | Adds the hiding styles and the quick search buttons to Gmail. The extension does not read email content. |

**Remote code:** No.

**Data usage:** none of the categories. The extension does not collect or transmit user data. (Settings stay in the user's own Chrome sync storage.)

**Images:** store icon `src/icons/icon128.png`; screenshots `store/screenshot-1-focus.png` … `store/screenshot-5-settings.png` (1280×800, anonymized with lorem ipsum); small promo tile `store/promo-small-440x280.png`.

**Homepage / support:** https://github.com/cmelero96/gmail-declutter

## What's new in 2.0 (for the update notes)

- New options: "N new" badges, label chips, attachments, bold unread text, unread counters, Gemini button, side panel
- Previews can show only on hover
- Focus mode and the Alt+Shift+D shortcut
- Your own quick searches, with an options page
- Separate settings per Gmail account
- Dark theme, 44 languages, a new icon
- Faster: no more work on every change in the page, and no flash of hidden elements
