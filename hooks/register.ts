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

  // Rewriting the props, not drawing a tree, keeps the engine's animation,
  // elapsed time and token count.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const phrase = PHRASES[(await read($, index)) % PHRASES.length]

    if (phrase === undefined) {
      return next(e)
    }

    const word = write(phrase, options.script)
    // `message` is drawn instead of `word` (a running task, a status): keep it
    // after the dhikr.
    const { message } = e.props

    return next({
      ...e,
      props: { ...e.props, word, message: message === null ? null : `${word} · ${message}` },
    })
  })
}
