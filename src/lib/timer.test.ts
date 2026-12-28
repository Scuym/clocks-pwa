import { describe, expect, it } from 'vitest'
import { createTimer, formatLeft, parseTimer, pause, remaining, resume, skip, startPreset, stop, tick } from './timer.ts'

const MIN = 60_000
const started = () => startPreset(createTimer(), { work: 25, rest: 5 }, 0)

describe('timer', () => {
  it('counts from the end time, even after a long gap', () => {
    expect(remaining(started(), 10 * MIN)).toBe(15 * MIN)
    expect(remaining(started(), 90 * MIN)).toBe(0)
  })
  it('keeps the time left while paused', () => {
    const paused = pause(started(), 10 * MIN)
    expect(remaining(paused, 60 * MIN)).toBe(15 * MIN)
    expect(remaining(resume(paused, 60 * MIN), 61 * MIN)).toBe(14 * MIN)
  })
  it('waits for a tap after each phase and counts finished work', () => {
    const running = started()
    expect(tick(running, 25 * MIN - 1)).toBe(running)
    const rest = tick(running, 25 * MIN)
    expect(rest).toMatchObject({ status: 'ready', phase: 'short', left: 5 * MIN, completed: 1 })
    const work = tick(resume(rest, 30 * MIN), 35 * MIN)
    expect(work).toMatchObject({ status: 'ready', phase: 'work', session: 2, completed: 1 })
  })
  it('gives a long break after four sessions, then starts over', () => {
    let timer = started()
    for (let i = 0; i < 7; i++) timer = skip(timer)
    expect(timer).toMatchObject({ phase: 'long', session: 4, duration: 15 * MIN, completed: 0 })
    expect(skip(timer)).toMatchObject({ phase: 'work', session: 1 })
  })
  it('keeps the total when stopped', () => {
    expect(stop(tick(started(), 25 * MIN))).toEqual(createTimer(1))
  })
  it('restores a save, or only its total when the rest is unusable', () => {
    expect(parseTimer(JSON.stringify(started()))).toEqual(started())
    expect(parseTimer(JSON.stringify({ ...started(), completed: 7, session: 9 }))).toEqual(createTimer(7))
    for (const json of [null, '', 'null', '[]']) expect(parseTimer(json)).toEqual(createTimer())
  })
  it('formats the time left', () => {
    expect([25 * MIN, 24 * MIN + 1, 999, 0, 90 * MIN].map(formatLeft)).toEqual(['25:00', '24:01', '00:01', '00:00', '90:00'])
  })
})
