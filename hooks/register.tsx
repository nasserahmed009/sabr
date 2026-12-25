import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { PHRASES } from './phrases'
import type { Phrase } from './phrases'

const index = atom({ plugin: 'sabr', key: 'index' } as const, 0)

const write = (phrase: Phrase, script: unknown): string => {
  switch (script) {
    case 'transliteration':
      return phrase.latin
    case 'both':
      return `${phrase.latin} · ${phrase.arabic}`
    case 'translation':
      return `${phrase.latin} (${phrase.meaning})`
    default:
      return phrase.arabic
  }
}

// Fonts draw the end of "Allah" as one narrow glyph, which leaves empty cells in
// a terminal's grid. Naming each letter's joined form (initial lam, medial lam,
// final heh) keeps them three letters. An invisible joiner would do the same, but
// the terminal renderer drops it.
const forGrid = (text: string): string =>
  text.replace(/لله(?!\p{L})/gu, '\uFEDF\uFEE0\uFEEA')

// A random phrase other than the current one.
const another = (current: number): number =>
  (current + 1 + Math.floor(Math.random() * (PHRASES.length - 1))) % PHRASES.length

export const register: Register = (on, options) => {
  const seconds = typeof options.seconds === 'number' ? options.seconds : 10

  on('session.start', async ($, e, next) => {
    await update($, index, another)
    $.clock.every(seconds * 1000, () => update($, index, another))

    return next(e)
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const phrase = PHRASES[(await read($, index)) % PHRASES.length]

    if (phrase === undefined) {
      return next(e)
    }

    const word = write(phrase, options.script)
    // `message` is drawn instead of `word` (a running task, a status): keep it
    // after the dhikr.
    const { message } = e.props
    const hasArabic = /\p{Script=Arabic}/u.test(word)

    // Rewriting the props keeps the engine's animation, time and token count.
    if (e.surface !== 'terminal' || !hasArabic) {
      return next({
        ...e,
        props: { ...e.props, word, message: message === null ? null : `${word} · ${message}` },
      })
    }

    // The terminal's shimmer colors one letter at a time, which breaks the joins
    // between Arabic letters. So the dhikr is a Text of its own, in one color,
    // before the engine's line, which has a blank row above it. An empty word would bring the engine's own back.
    const { Box, Text } = $.ui.resolve(e)
    const line = await next(
      message === null ? { ...e, props: { ...e.props, word: ' ', suffix: '' } } : e,
    )

    return (
      <Box gap={1}>
        <Box flexShrink={0} marginTop={1}>
          <Text color="claude">{forGrid(word)}</Text>
        </Box>
        {line}
      </Box>
    )
  })
}
