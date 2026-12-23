import { stages, type Stage } from './stage'

/** Story time: every stage has its own date, and the clock ticks forward from there. */
export function nightTime(stage: Stage, stageAt: number, now = Date.now()) {
  const { clock: [y, mo, d, h, m], cap } = stages[stage]
  const gone = stageAt ? Math.min(cap, Math.max(0, Math.floor((now - stageAt) / 60000))) : 0
  return new Date(y, mo, d, h, m + gone)
}
/** The day in words. Whatever shows a date asks here, so no two of them can disagree. */
export const shortDay = (stage: Stage, stageAt: number, now?: number) => nightTime(stage, stageAt, now).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const longDay = (stage: Stage) => nightTime(stage, 0).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
export const loginTime = (stage: Stage) => nightTime(stage, 0).toString().slice(0, 10) + ' ' + stages[stage].login
export const members = (stage: Stage, stageAt: number, now = Date.now()) => stages[stage].members(Math.floor(Math.max(0, now - stageAt) / 2500))
