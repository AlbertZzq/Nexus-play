import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/PageHeader'
import { appendStudyRecord, deleteStudyRecords, finishStudyTask, readSession, recordStudyError, saveSession, studyCompareKey, studyCsv, studyElapsed, studyOutcome, studyPath, studyProtocol, studyReasons, studyRecords, studyTasks, type StudyRecord, type StudySession } from '../utils/p2Study'
import '../styles/p2-study.css'

function readResults() {
  try { return { records: studyRecords(), error: '' } } catch {
    return { records: [] as StudyRecord[], error: 'Could not read study results. Check browser storage before continuing.' }
  }
}

export function P2Study() {
  const [participant, setParticipant] = useState('')
  const [design, setDesign] = useState<StudySession['design']>('a')
  const [session, setSession] = useState(readSession)
  const [{ records, error: readError }, setResults] = useState(readResults)
  const [task, setTask] = useState<(typeof studyTasks)[number]['id']>('find')
  const [reason, setReason] = useState<keyof typeof studyReasons | ''>('')
  const [ease, setEase] = useState('')
  const [satisfaction, setSatisfaction] = useState('')
  const [preference, setPreference] = useState('')
  const [error, setError] = useState('')
  const run = session?.run
  const currentRecords = records.filter(record => session?.id === record.id && record.design === session.design)
  const surveySaved = currentRecords.some(record => record.ease !== undefined)
  const pending = studyTasks.filter(item => !currentRecords.some(record => record.task === item.id))
  const attemptedAll = pending.length === 0
  const selectedTask = run ? studyTasks.find(item => item.id === run.task) : pending.find(item => item.id === task) ?? pending[0]
  const secondDesign = session?.design === 'a' ? 'b' : 'a'
  const inFirstRound = session?.firstDesign === session?.design

  function update(action: () => void) {
    try {
      action()
      setSession(readSession())
      setResults(readResults())
      setError('')
    } catch {
      setError('Browser storage is unavailable. Enable local storage before recording study results.')
    }
  }
  function start(event: FormEvent) {
    event.preventDefault()
    const code = participant.trim().toUpperCase()
    if (!/^[A-Z0-9][A-Z0-9-]{0,15}$/.test(code)) {
      setError('Enter an anonymous code such as P07, using up to 16 letters, numbers or hyphens.')
      return
    }
    update(() => saveSession({ id: Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join(''), participant: code, design, firstDesign: design, protocol: studyProtocol }))
  }
  function finish(outcome: 'success' | 'failure' | 'skipped') {
    if (!selectedTask || (outcome !== 'success' && !reason)) return
    update(() => {
      finishStudyTask(selectedTask.id, outcome, 'observer', reason || undefined)
      setReason('')
    })
  }

  function endSession() {
    if (!session) return
    for (const variant of ['a', 'b'] as const) sessionStorage.removeItem(studyCompareKey({ ...session, design: variant }))
    saveSession(null)
    setTask('find')
    setReason('')
    setEase('')
    setSatisfaction('')
    setPreference('')
    setParticipant('')
  }

  const reasonPicker = <label>Reason for failure or skip
    <select value={reason} onChange={event => {
      const value = event.target.value
      setReason(Object.hasOwn(studyReasons, value) ? value as keyof typeof studyReasons : '')
    }}>
      <option value="">Choose a reason</option>
      {Object.entries(studyReasons).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  </label>

  return <div className="p2-study">
    <PageHeader title="Usability Study" description="Run the same four tasks in both mobile designs with an anonymous participant code." />
    <Link to={studyPath + '/results'}>Results Dashboard</Link>
    <section className="p2-study-panel">
      <h2>Participant session</h2>
      {session ? <>
        <p>{session.participant} · Design {session.design.toUpperCase()}</p>
        {session.firstDesign && <p>Round {inFirstRound ? '1' : '2'} of 2 · {session.firstDesign === 'a' ? 'A → B' : 'B → A'}</p>}
        {run ? <>
          <h3>{selectedTask?.label}</h3>
          <p>{selectedTask?.prompt}</p>
          <p role="status">Task in progress · {run.errors} recorded {run.errors === 1 ? 'error' : 'errors'}</p>
          <p>Use the manual controls for errors and outcomes you directly observe.</p>
          <div className="p2-study-actions">
            <Link className="button-link" to={studyPath + '/mobile/' + session.design}>Open Design {session.design.toUpperCase()}</Link>
            <button type="button" onClick={() => update(() => recordStudyError('observer'))}>Record an error</button>
            <button type="button" onClick={() => finish('success')}>Mark completed</button>
          </div>
          <div className="p2-study-actions">
            {reasonPicker}
            <button type="button" disabled={!reason} onClick={() => finish('failure')}>End as incomplete</button>
            <button type="button" disabled={!reason} onClick={() => finish('skipped')}>Skip task</button>
          </div>
        </> : <>
          <p role="status">{currentRecords.filter(record => record.task).length} task outcomes saved.</p>
          {selectedTask ? <>
            <label htmlFor="study-task">Task</label>
            <select id="study-task" value={selectedTask.id} onChange={event => {
              const next = pending.find(item => item.id === event.target.value)
              if (next) { setTask(next.id); setReason('') }
            }}>{pending.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
            <p>{selectedTask.prompt}</p>
            <div className="p2-study-actions">
              <button type="button" onClick={() => update(() => {
                if (selectedTask.id === 'compare') sessionStorage.removeItem(studyCompareKey(session))
                saveSession({ ...session, run: { task: selectedTask.id, start: Date.now(), errors: 0 } })
                setReason('')
              })}>Start task</button>
              {reasonPicker}
              <button type="button" disabled={!reason} onClick={() => finish('skipped')}>Skip task</button>
            </div>
          </> : <p>All four tasks have an outcome. Complete the questionnaire to continue.</p>}
        </>}
      </> : <form onSubmit={start} className="p2-study-actions">
        <div><label htmlFor="study-participant">Participant code</label>
          <input id="study-participant" value={participant} onChange={event => setParticipant(event.target.value)} maxLength={16} required autoComplete="off" aria-describedby="study-id-help" />
          <small id="study-id-help">Use an assigned anonymous ID, for example P07.</small></div>
        <div><label htmlFor="study-design">Design</label>
          <select id="study-design" value={design} onChange={event => setDesign(event.target.value === 'b' ? 'b' : 'a')}>
            <option value="a">A → B · Dark design first</option><option value="b">B → A · Light design first</option>
          </select></div>
        <button type="submit">Start study</button>
      </form>}
      {(error || readError) && <p role="alert">{error || readError}</p>}
    </section>
    {session && !run && <section className="p2-study-panel">
      <h2>Participant questionnaire</h2>
      {session.firstDesign && !attemptedAll ? <p>Record an outcome for all four tasks before rating this design.</p> : surveySaved ? <p role="status">Questionnaire saved.</p> : <form className="p2-study-actions" onSubmit={event => {
        event.preventDefault()
        if (!ease || !satisfaction) return
        update(() => appendStudyRecord({ id: session.id, participant: session.participant, design: session.design, firstDesign: session.firstDesign, protocol: session.protocol, end: Date.now(), ease: Number(ease), satisfaction: Number(satisfaction) }))
      }}>
        <div><label htmlFor="study-ease">Ease of use (1–5)</label><select required id="study-ease" value={ease} onChange={event => setEase(event.target.value)}>
          <option value="">Choose a rating</option>{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></div>
        <div><label htmlFor="study-satisfaction">Satisfaction (1–5)</label><select required id="study-satisfaction" value={satisfaction} onChange={event => setSatisfaction(event.target.value)}>
          <option value="">Choose a rating</option>{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></div>
        <button type="submit">Save questionnaire</button>
      </form>}
      
      {session.firstDesign && attemptedAll && surveySaved && (inFirstRound
        ? <button type="button" onClick={() => update(() => {
          saveSession({ ...session, design: secondDesign })
          setTask('find')
          setEase('')
          setSatisfaction('')
        })}>Continue to Design {secondDesign.toUpperCase()}</button>
        : <form className="p2-study-actions" onSubmit={event => {
          event.preventDefault()
          if (preference !== 'a' && preference !== 'b' && preference !== 'no preference') return
          update(() => {
            appendStudyRecord({ id: session.id, participant: session.participant, design: session.design, firstDesign: session.firstDesign, protocol: session.protocol, end: Date.now(), preference })
            endSession()
          })
        }}>
          <div><label htmlFor="study-preference">Preferred design</label>
            <select id="study-preference" required value={preference} onChange={event => setPreference(event.target.value)}>
              <option value="">Choose an answer</option><option value="a">Design A</option><option value="b">Design B</option><option value="no preference">No preference</option>
            </select></div>
          <button type="submit">Save preference and finish</button>
        </form>)}
      <button type="button" onClick={() => update(endSession)}>End session</button>
    </section>}
    <StudyResults records={records} />
  </div>
}

const attempts = (records: StudyRecord[]) => records.filter(record => {
  const outcome = studyOutcome(record)
  return outcome === 'success' || outcome === 'failure'
})
const successfulTimes = (records: StudyRecord[]) => records.flatMap(row => {
  const elapsed = studyElapsed(row)
  return studyOutcome(row) === 'success' && elapsed !== undefined ? [elapsed / 1000] : []
})
const observedErrors = (records: StudyRecord[]) => attempts(records).flatMap(row =>
  row.errors !== undefined && Number.isInteger(row.errors) && row.errors >= 0 ? [row.errors] : [])
function ratings(records: StudyRecord[], field: 'ease' | 'satisfaction') {
  return records.flatMap(row => {
    const value = row[field]
    return !row.task && !row.preference && value !== undefined && Number.isInteger(value) && value >= 1 && value <= 5 ? [value] : []
  })
}

function completedSessionIds(records: StudyRecord[]) {
  const bySession = new Map<string, StudyRecord[]>()
  for (const row of records) {
    const group = bySession.get(row.id)
    if (group) group.push(row)
    else bySession.set(row.id, [row])
  }
  return new Set([...bySession].filter(([, rows]) => rows.some(row => row.preference) &&
    (['a', 'b'] as const).every(design => {
      const round = rows.filter(row => row.design === design)
      return ratings(round, 'ease').length > 0 && ratings(round, 'satisfaction').length > 0 &&
        studyTasks.every(task => round.some(row => row.task === task.id && studyOutcome(row) !== undefined))
    })).map(([id]) => id))
}
function mean(values: number[]) {
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null
}

const successRate = (records: StudyRecord[]) => {
  const rows = attempts(records)
  return rows.length ? 100 * rows.filter(row => studyOutcome(row) === 'success').length / rows.length : null
}
const completionTime = (records: StudyRecord[]) => mean(successfulTimes(records))
const averageErrors = (records: StudyRecord[]) => mean(observedErrors(records))
const satisfactionScore = (records: StudyRecord[]) => mean(ratings(records, 'satisfaction'))

function display(value: number | null, unit: string, digits = 1) {
  return value === null ? '—' : value.toFixed(digits) + unit
}

const chartMetrics = [
  { label: 'Success rate', measure: successRate, unit: '%', max: 100 },
  { label: 'Avg. completion time', measure: completionTime, unit: ' s' },
  { label: 'Avg. errors per attempt', measure: averageErrors, unit: '' },
  { label: 'Avg. satisfaction', measure: satisfactionScore, unit: ' / 5', max: 5 },
]

function StudyMetricCharts({ records }: { records: StudyRecord[] }) {
  const designs = (['a', 'b'] as const).map(design => ({ design, rows: records.filter(row => row.design === design) }))
  return <div className="p2-study-chart p2-study-metrics" aria-label="Design comparison charts">
    {chartMetrics.map(metric => {
      const values = designs.map(group => metric.measure(group.rows))
      const scale = metric.max ?? Math.max(1, ...values.map(value => value ?? 0))
      return <section key={metric.label}>
        <h3>{metric.label}</h3>
        {designs.map(({ design }, i) => <div key={design} className="p2-study-bar" data-variant={design}>
          <span>Design {design.toUpperCase()}</span>
          {values[i] === null ? <span>No observations</span> : <>
            <progress aria-label={metric.label + ', Design ' + design.toUpperCase()} value={values[i]} max={scale} />
            <span>{display(values[i], metric.unit, metric.max === 100 ? 0 : 1)}</span>
          </>}
        </div>)}
      </section>
    })}
  </div>
}
const metrics: [string, (records: StudyRecord[]) => string | number][] = [
  ['Task attempts', records => attempts(records).length],
  ['Skipped tasks', records => records.filter(row => studyOutcome(row) === 'skipped').length],
  ['Success rate', records => display(successRate(records), '%', 0)],
  ['Successful attempts with timing', records => successfulTimes(records).length],
  ['Avg. completion time', records => display(completionTime(records), ' s')],
  ['Attempts with error counts', records => observedErrors(records).length],
  ['Total errors', records => {
    const counts = observedErrors(records)
    return counts.length ? counts.reduce((sum, value) => sum + value, 0) : '—'
  }],
  ['Avg. errors per attempt', records => display(averageErrors(records), '')],
  ['Avg. ease of use', records => display(mean(ratings(records, 'ease')), ' / 5')],
  ['Satisfaction responses', records => ratings(records, 'satisfaction').length],
  ['Avg. satisfaction', records => display(satisfactionScore(records), ' / 5')],
]

export function P2StudyResults() {
  const [{ records, error }, setResults] = useState(readResults)
  const [pendingDelete, setPendingDelete] = useState('')
  const [deleteMessage, setDeleteMessage] = useState('')
  const sessions = [...new Set(records.map(record => record.id))]
  const activeId = readSession()?.id

  function remove(id: string) {
    if (readSession()?.id === id) return
    try {
      deleteStudyRecords(id)
      setResults(readResults())
      setPendingDelete('')
      setDeleteMessage('Session records deleted.')
    } catch { setDeleteMessage('Could not delete the session. Check browser storage and try again.') }
  }

  return <div className="p2-study">
    <PageHeader title="Results Dashboard" description="Compare anonymized observations saved on this browser." />
    <Link to={studyPath}>Back to Usability Study</Link>
    {error && <p role="alert">{error}</p>}
    <StudyResults records={records} />
    {sessions.length > 0 && <section className="p2-study-panel p2-study-records">
      <h2>Saved sessions</h2>
      {sessions.map(id => {
        const rows = records.filter(record => record.id === id)
        const first = rows[0]
        return <details key={id}>
          <summary>{first.participant} · {first.firstDesign?.toUpperCase() === 'A' ? 'AB' : first.firstDesign ? 'BA' : 'Order unavailable'}
            {' · '}{new Date(first.end).toLocaleDateString()} · {rows.length} records</summary>
          <ul>{rows.map((row, index) => <li key={index}>
            {row.preference ? 'Preference: ' + row.preference.toUpperCase() : 'Design ' + row.design.toUpperCase() + ' · ' +
              (row.task ? (studyTasks.find(task => task.id === row.task)?.label ?? row.task) + ' · ' + (studyOutcome(row) ?? 'Outcome unrecorded') +
                (row.reason ? ' · ' + studyReasons[row.reason] : '') + (row.errors === undefined ? ' · Errors unrecorded' : ' · ' + row.errors + ' errors') +
                (studyElapsed(row) === undefined ? '' : ' · ' + display((studyElapsed(row) ?? 0) / 1000, ' s')) +
                (row.resultSource ? ' · ' + row.resultSource : '') : 'Ease ' + (row.ease ?? '—') + '/5 · Satisfaction ' + (row.satisfaction ?? '—') + '/5')}
          </li>)}</ul>
          {id === activeId ? <p>Finish or end this session before deleting its records.</p>
            : pendingDelete === id ? <div className="p2-study-actions">
              <span>Delete all records for this session?</span>
              <button type="button" onClick={() => remove(id)}>Confirm delete</button>
              <button type="button" onClick={() => setPendingDelete('')}>Cancel</button>
            </div> : <button type="button" onClick={() => setPendingDelete(id)}>Delete session</button>}
        </details>
      })}
    </section>}
    {deleteMessage && <p role="status">{deleteMessage}</p>}
  </div>
}

function StudyResults({ records }: { records: StudyRecord[] }) {
  const [protocol, setProtocol] = useState<typeof studyProtocol | 'unversioned'>(studyProtocol)
  const [pairedOnly, setPairedOnly] = useState(false)
  const hasUnversioned = records.some(record => !record.protocol)
  const cohort = records.filter(record => (record.protocol ?? 'unversioned') === protocol)
  const complete = completedSessionIds(cohort)
  const analysis = pairedOnly ? cohort.filter(record => complete.has(record.id)) : cohort

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([studyCsv(records)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'nexusplay-usability-results.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <section className="p2-study-panel">
      <h2>Design A vs Design B</h2>
      <button type="button" disabled={!records.length} onClick={exportCsv}>Export CSV</button>
      {!records.length && <p>No observations have been recorded on this browser.</p>}
      {records.length > 0 && <>
        {hasUnversioned && <label>Study protocol
          <select value={protocol} onChange={event => setProtocol(event.target.value === 'unversioned' ? 'unversioned' : studyProtocol)}>
            <option value={studyProtocol}>Fixed task goals</option>
            <option value="unversioned">Unversioned records</option>
          </select>
        </label>}
        {protocol === 'unversioned' && <p>The task rules for these records are unconfirmed. Review them separately.</p>}
        <label><input type="checkbox" checked={pairedOnly} onChange={event => setPairedOnly(event.target.checked)} /> Complete A/B sessions only</label>
        <p>{complete.size} complete A/B {complete.size === 1 ? 'session' : 'sessions'}</p>
        <p>CSV includes all saved rows with their study protocol. The table shows the selected group.</p>
        {!analysis.length && <p>No observations match this selection.</p>}
      </>}
      {analysis.length > 0 && <>
        <p>Completion time uses timed successes. Success rate uses recorded successes and failures. Skips and missing values are excluded from those rates. Error averages use recorded counts. Ratings use a 1–5 scale.</p>
        <div className="p2-study-table" role="region" aria-label="Design results table" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Metric</th><th scope="col">Design A</th><th scope="col">Design B</th></tr></thead>
            <tbody>{metrics.map(([label, measure]) => <tr key={label}><th scope="row">{label}</th>
              {(['a', 'b'] as const).map(design => <td key={design}>{measure(analysis.filter(record => record.design === design))}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <StudyMetricCharts records={analysis} />
        {analysis.some(record => record.preference) && <p>Preference votes · A: {analysis.filter(record => record.preference === 'a').length} · B: {analysis.filter(record => record.preference === 'b').length} · No preference: {analysis.filter(record => record.preference === 'no preference').length}</p>}
      </>}
      {analysis.some(record => record.task) && <div className="p2-study-chart">
        {studyTasks.map(item => <section key={item.id}>
          <h3>{item.label}</h3>
          {(['a', 'b'] as const).map(variant => {
            const group = attempts(analysis.filter(record => record.task === item.id && record.design === variant))
            const completed = group.filter(record => studyOutcome(record) === 'success')
            const mean = completionTime(group)
            return <div key={variant} className="p2-study-bar" data-variant={variant}>
              <span>Design {variant.toUpperCase()}</span>
              {group.length ? <><progress aria-label={item.label + ' completion, Design ' + variant.toUpperCase()} value={completed.length} max={group.length} />
                <span>{completed.length}/{group.length} completed</span>
                {mean !== null && <span>{mean.toFixed(1)}s average</span>}</> : <span>No observations</span>}
            </div>
          })}
        </section>)}
      </div>}
    </section>
}
