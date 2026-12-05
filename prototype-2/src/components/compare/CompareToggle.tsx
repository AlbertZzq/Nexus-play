import { compareLimit, useCompare } from './compareContext'

export function CompareToggle({ id, title }: { id: string; title: string }) {
  const { ids, add, remove } = useCompare()
  const compared = ids.includes(id)
  return <button type="button" className="p2-compare-toggle" aria-pressed={compared}
    aria-label={compared ? 'Remove ' + title + ' from comparison' : 'Add ' + title + ' to comparison'}
    disabled={!compared && ids.length >= compareLimit} onClick={() => compared ? remove(id) : add(id)}>
    {compared ? '✓ In comparison' : '+ Compare'}
  </button>
}
