export const studyPath = '/usability-test'
export const studyProtocol = 'fixed-goals-v1'
export const studyTasks = [
  { id: 'find', label: 'Find a specific game', prompt: 'Find Elden Ring and open its game details.' },
  { id: 'filter', label: 'Apply game filters', prompt: 'Choose the RPG genre and PC platform, then tap Apply filters. Leave mode and price unrestricted.' },
  { id: 'compare', label: 'Compare two games', prompt: 'Open Compare with exactly Hades and Balatro selected.' },
  { id: 'control', label: 'Pair and control the 3D Showroom', prompt: 'Pair with the desktop Showroom, switch games with Previous or Next, and rotate the view.' },
] as const

type Task = typeof studyTasks[number]['id']
export const studyReasons = {
  task_not_completed: 'Goal not reached',
  time_limit: 'Time limit reached',
  technical_issue: 'Technical issue',
  participant_stopped: 'Participant chose to stop',
}
type Reason = keyof typeof studyReasons
type Outcome = 'success' | 'failure' | 'skipped'
type StudyError = 'wrong_game' | 'wrong_filters' | 'pairing_rejected' | 'observer'
type ErrorCounts = Partial<Record<StudyError, number>>

export type StudyAction =
  | { type: 'find'; gameId: string; visitId: string }
  | { type: 'filter'; genre: string; platform: string; mode: string; priceLimited: boolean }
  | { type: 'compare'; ids: readonly string[] }
  | { type: 'control'; command: 'step' | 'rotate' }
  | { type: 'error'; reason: 'pairing_rejected' }

export type StudySession = {
  id: string
  participant: string
  design: 'a' | 'b'
  firstDesign?: 'a' | 'b'
  protocol?: typeof studyProtocol
  run?: { task: Task; start: number; errors: number; errorTypes?: ErrorCounts; lastWrongVisit?: string; step?: boolean; rotate?: boolean }
}
export type StudyRecord = {
  id: string; participant: string; design: StudySession['design']; task?: Task
  start?: number; end: number; errors?: number; complete?: boolean; ease?: number; satisfaction?: number
  firstDesign?: StudySession['design']; preference?: 'a' | 'b' | 'no preference'; resultSource?: 'automatic' | 'observer'
  outcome?: Outcome; reason?: Reason; errorTypes?: ErrorCounts; protocol?: typeof studyProtocol
}

const sessionKey = 'nexusplay-study-active'
const resultsKey = 'nexusplay-study-results'

export function studyCompareKey(session: StudySession) {
  return 'nexusplay-study-compare:' + session.id + ':' + session.design
}

export function readSession(): StudySession | null {
  try { return JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null') } catch { return null }
}
export function saveSession(session: StudySession | null) {
  if (session) sessionStorage.setItem(sessionKey, JSON.stringify(session))
  else sessionStorage.removeItem(sessionKey)
}
export function studyRecords(): StudyRecord[] {
  const stored = JSON.parse(localStorage.getItem(resultsKey) ?? '[]')
  return Array.isArray(stored) ? stored : []
}
export function appendStudyRecord(record: StudyRecord) {
  localStorage.setItem(resultsKey, JSON.stringify([...studyRecords(), record]))
}
export function deleteStudyRecords(id: string) {
  localStorage.setItem(resultsKey, JSON.stringify(studyRecords().filter(record => record.id !== id)))
}

export function studyOutcome(record: StudyRecord): Outcome | undefined {
  if (!record.task) return undefined
  return record.outcome ?? (record.complete === true ? 'success' : record.complete === false ? 'failure' : undefined)
}

export function finishStudyTask(task: Task, outcome: Outcome, resultSource: 'automatic' | 'observer', reason?: Reason) {
  const session = readSession()
  if (!session || (session.run && session.run.task !== task) || (!session.run && outcome !== 'skipped')) return
  const { id, design, participant, firstDesign, protocol, run } = session
  if (outcome !== 'success' && (!reason || !Object.hasOwn(studyReasons, reason))) return
  if (!studyRecords().some(row => row.id === id && row.design === design && row.task === task)) {
    const end = Math.max(Date.now(), run?.start ?? 0)
    appendStudyRecord({ id, design, participant, firstDesign, protocol, task, start: run?.start, end, errors: run?.errors ?? 0,
      complete: outcome === 'skipped' ? undefined : outcome === 'success', outcome, resultSource, reason: outcome === 'success' ? undefined : reason, errorTypes: run?.errorTypes })
  }
  saveSession({ id, design, participant, firstDesign, protocol })
}

export function recordStudyError(reason: StudyError, visitId?: string) {
  const session = readSession()
  if (!session?.run || (visitId && session.run.lastWrongVisit === visitId)) return
  const { run } = session
  saveSession({ ...session, run: {
    ...run, lastWrongVisit: visitId ?? run.lastWrongVisit, errors: run.errors + 1,
    errorTypes: { ...run.errorTypes, [reason]: (run.errorTypes?.[reason] ?? 0) + 1 },
  } })
}

export function emitStudyAction(action: StudyAction) {
  window.dispatchEvent(new CustomEvent('nexusplay:study-action', { detail: action }))
}

export function recordStudyAction(action: StudyAction) {
  const session = readSession()
  if (!session?.run) return
  const { run } = session
  if (action.type === 'error') {
    if (run.task === 'control' && action.reason === 'pairing_rejected') recordStudyError(action.reason)
    return
  }
  if (action.type !== run.task) return
  if (action.type === 'find' && action.gameId !== 'elden-ring') return recordStudyError('wrong_game', action.visitId)
  if (action.type === 'filter' && (action.genre !== 'RPG' || action.platform !== 'PC' || action.mode || action.priceLimited)) {
    return recordStudyError('wrong_filters')
  }
  if (action.type === 'compare' && !(action.ids.length === 2 && action.ids.includes('hades') && action.ids.includes('balatro'))) return
  if (action.type === 'control') {
    if (action.command !== 'step' && action.command !== 'rotate') return
    const next = { ...run, [action.command]: true }
    if (!next.step || !next.rotate) return saveSession({ ...session, run: next })
  }
  finishStudyTask(run.task, 'success', 'automatic')
}

export function studyElapsed(record: StudyRecord) {
  const { start, end } = record
  if (start === undefined || !Number.isFinite(start) || !Number.isFinite(end) || end < start) return undefined
  return end - start
}

function isoTime(value: number | undefined) {
  if (value === undefined) return ''
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? date.toISOString() : ''
}

export function studyCsv(records: StudyRecord[]) {
  const headers = ['session_id', 'participant', 'design', 'task', 'started_at', 'ended_at', 'completed', 'errors', 'elapsed_ms', 'ease_1_to_5', 'satisfaction_1_to_5', 'design_order', 'preferred_design', 'result_source', 'outcome', 'failure_reason', 'error_types', 'study_protocol']
  return [headers, ...records.map(r => [
    r.id, r.participant, r.design.toUpperCase(), r.task ?? (r.preference ? 'preference' : 'survey'),
    isoTime(r.start), isoTime(r.end),
    r.complete ?? '', r.errors ?? '', studyElapsed(r) ?? '', r.ease ?? '', r.satisfaction ?? '',
    r.firstDesign === 'a' ? 'A → B' : r.firstDesign === 'b' ? 'B → A' : '', r.preference?.toUpperCase() ?? '', r.resultSource ?? '',
    studyOutcome(r) ?? '', r.reason ?? '', Object.entries(r.errorTypes ?? {}).map(([type, count]) => type + ':' + count).join(' | '), r.protocol ?? 'unversioned',
  ])].map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n')
}

