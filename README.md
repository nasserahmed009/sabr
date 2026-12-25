# Sabr

Shows Islamic dhikr and short duas in place of Claude Code's loading messages. While Claude works, the spinner reads "سبحان الله…", "الحمد لله…" or "لا حول ولا قوة إلا بالله…", and moves to another dhikr every 10 seconds. The elapsed time and token count stay, and when Claude shows a status such as "Running tests", it follows the dhikr.

## Install

In a Claude Code terminal session:

```
/plugin install sabr --marketplace nasserahmed009/sabr
```

Answer `y` to add the marketplace, then choose a scope. The user scope turns Sabr on in all your sessions.

Or from a shell:

```
claude plugin install sabr --marketplace nasserahmed009/sabr
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `nasserahmed009/sabr`, then Add plugin.

There is nothing else to run: the dhikr appears whenever Claude is working.

## Settings

| Setting | What it does | Values | Default |
| --- | --- | --- | --- |
| `script` | What to show | `arabic`: سبحان الله<br>`translation`: سبحان الله · Glory be to Allah | `arabic` |
| `seconds` | How long each dhikr stays | 3 to 300 | 10 |

To change them, in Claude Code:

```
/plugin configure sabr@sabr
```

Or set them as you install, from a shell:

```
claude plugin install sabr --marketplace nasserahmed009/sabr --config script=translation --config seconds=20
```

## Turn it off or on

From a shell:

```
claude plugin disable sabr@sabr
claude plugin enable sabr@sabr
```

To remove it:

```
claude plugin uninstall sabr@sabr
```

Restart Claude Code sessions that are already open.

## Update

```
claude plugin marketplace update sabr
claude plugin update sabr@sabr
```

Then restart Claude Code.

## Good to know

- Terminals give every letter the same width, so Arabic can look stretched. A monospace font with Arabic support helps.
- In a narrow terminal, a dhikr with its translation goes on a line of its own above the timer.
- Mobile apps do not let a plugin change the loading message.
- The list of dhikr is in `hooks/phrases.ts`.
- The plugin makes no network requests and does not read your files or conversation.

## License

[MIT](LICENSE)
