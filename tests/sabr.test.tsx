import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import type { Engine } from 'claude-code/testing'

import { PHRASES } from '../hooks/phrases'

type Props = { word: string; message: string | null; suffix: string; mode: 'thinking' | 'tool-use' }

const PROPS: Props = { word: 'Sauteing', message: null, suffix: '…', mode: 'thinking' }

// Stands for the engine: draws the props that reach it.
const engine = (on: On) => {
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', { component: 'Spinner' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.props.message ?? e.props.word}</Text>
  })

  return clock
}

const start = ($: Engine) => $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

const draw = async ($: Engine, surface: 'terminal' | 'desktop' | 'vscode', props: Partial<Props> = {}) => {
  const ui = await $.ui.mount({
    plugin: 'sabr',
    component: 'Spinner',
    requestId: 'main',
    surface,
    props: { ...PROPS, ...props },
  })
  const texts = await ui.findAll({ type: 'Text' })
  const text = texts.map(t => t.text.trim()).filter(Boolean).join(' · ').replaceAll('\uFEDF\uFEE0\uFEEA', 'لله')
  await ui.unmount()

  return text
}

const arabic = PHRASES.map(p => p.arabic)

test('a dhikr replaces the word on every surface with a spinner', async ($, on) => {
  engine(on)
  await start($)

  for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
    expect(arabic.includes(await draw($, surface))).toBe(true)
  }
})

test('it holds while the mode changes, then moves on with time', async ($, on) => {
  const clock = engine(on)
  await start($)

  const first = await draw($, 'terminal')
  expect(await draw($, 'terminal', { mode: 'tool-use' })).toBe(first)

  await clock.advance(10_000)
  const second = await draw($, 'terminal')
  expect(second === first).toBe(false)
  expect(arabic.includes(second)).toBe(true)
})

test('a status message stays, after the dhikr', async ($, on) => {
  engine(on)
  await start($)

  const text = await draw($, 'terminal', { message: 'Running tests' })
  expect(arabic.some(p => text === `${p} · Running tests`)).toBe(true)
})

test('in a terminal the dhikr is one Text, and "Allah" is spread over its cells', async ($, on) => {
  const clock = engine(on)
  await start($)

  for (let i = 0; i < 60; i += 1) {
    const ui = await $.ui.mount({ plugin: 'sabr', component: 'Spinner', requestId: 'main', surface: 'terminal', props: PROPS })
    const text = (await ui.find({ type: 'Text' }))?.text ?? ''
    await ui.unmount()

    expect(arabic.includes(text.replaceAll('\uFEDF\uFEE0\uFEEA', 'لله'))).toBe(true)
    expect(/لله(?!\p{L})/u.test(text)).toBe(false)
    await clock.advance(10_000)
  }
})

test('script: translation puts the English beside the Arabic', { options: { script: 'translation' } }, async ($, on) => {
  engine(on)
  await start($)

  const all = PHRASES.map(p => `${p.arabic} · ${p.meaning}`)
  for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
    expect(all.includes(await draw($, surface))).toBe(true)
  }
})

test('phrases are unique and fit an 80-column terminal with their meaning', () => {
  expect(new Set(arabic).size).toBe(PHRASES.length)
  expect(PHRASES.filter(p => `${p.arabic} · ${p.meaning}`.length > 78)).toEqual([])
})
