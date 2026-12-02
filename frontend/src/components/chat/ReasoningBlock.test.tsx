import { afterEach, beforeEach, expect, mock, test } from 'bun:test'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { JSDOM } from 'jsdom'

mock.module('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }))

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' })
Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement,
  Element: dom.window.Element, Node: dom.window.Node, CustomEvent: dom.window.CustomEvent, IS_REACT_ACT_ENVIRONMENT: true })
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator })
const { default: ReasoningBlock } = await import('./ReasoningBlock')
let host: HTMLDivElement
let root: Root

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

test('long reasoning streaming into a collapsed block draws none of its text until the block is opened', () => {
  const long = 'The harbour master said the ferry runs at eight. '.repeat(1000)
  act(() => root.render(<ReasoningBlock reasoning={long} isStreaming />))
  act(() => root.render(<ReasoningBlock reasoning={`${long}More.`} isStreaming />))
  expect(host.textContent).not.toContain('harbour master')
  const toggle = host.querySelector('[data-reasoning-toggle]') as HTMLButtonElement
  act(() => toggle.click())
  expect(host.querySelector('pre')?.textContent).toBe(`${long}More.`)
})
