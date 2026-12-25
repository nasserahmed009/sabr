# Sabr

Shows Islamic dhikr in place of Claude Code's loading messages. While Claude works, the spinner reads "سبحان الله…", "الحمد لله…" or "لا حول ولا قوة إلا بالله…", and moves to another dhikr every 10 seconds. The elapsed time and token count stay, and when Claude shows a status such as "Running tests", it follows the dhikr.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install sabr --marketplace nasserahmed009/sabr
```

Answer `y` to add the marketplace, then choose a scope.

From a shell:

```
claude plugin install sabr --marketplace nasserahmed009/sabr
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `nasserahmed009/sabr`, then Add plugin.

## Options

- **Script**: `arabic` (default), `transliteration`, `both`, or `translation` (transliteration with its English meaning). Some terminals do not join Arabic letters or order them right to left correctly; choose `transliteration` there.
- **Seconds per dhikr**: 3 to 300, 10 by default.

The list of dhikr is in `hooks/phrases.ts`.

The plugin makes no network requests and does not read your files or conversation.
