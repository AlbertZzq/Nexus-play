import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-11-29T12:00:00Z')) })
afterEach(() => vi.useRealTimers())

it('uses one coherent upcoming filter pair and only months supported by future release events', () => {
  renderApp(['/'])
  const section = within(screen.getByRole('region', { name: 'Upcoming releases' }))
  expect(section.getAllByRole('combobox')).toHaveLength(2)
  expect(screen.getAllByRole('combobox')).toHaveLength(2)
  const month = section.getByRole('combobox', { name: 'Month' })
  expect(within(month).getAllByRole('option').map(option => option.getAttribute('value'))).toEqual(['', '2026-12', '2027-02'])
  expect(section.queryByRole('group', { name: 'Upcoming release month' })).not.toBeInTheDocument()
  expect(section.getByRole('status')).toHaveTextContent('3 games')
  expect(section.getByText(/Nov 30, 2026.*Feb 28, 2027/)).toBeVisible()
  expect(screen.queryByText(/exclusive/)).not.toBeInTheDocument()
})

it('shows the selected platform dates and resets back to the complete list', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  const section = within(screen.getByRole('region', { name: 'Upcoming releases' }))
  await user.selectOptions(section.getByRole('combobox', { name: 'Platform' }), 'PC')
  await user.selectOptions(section.getByRole('combobox', { name: 'Month' }), '2026-12')
  let dq = within(section.getByRole('article', { name: 'DRAGON QUEST MONSTERS: The Withered World' }))
  expect(dq.getByText('Dec 3, 2026')).toBeVisible()
  expect(dq.getByText('Dec 4, 2026')).toBeVisible()
  expect(dq.getByRole('link', { name: 'DRAGON QUEST MONSTERS: The Withered World' })).toHaveAttribute('href', '/release-games/dragon-quest-monsters-the-withered-world?platform=PC')
  await user.selectOptions(section.getByRole('combobox', { name: 'Platform' }), 'PlayStation')
  dq = within(section.getByRole('article', { name: 'DRAGON QUEST MONSTERS: The Withered World' }))
  expect(dq.queryByText('Dec 4, 2026')).not.toBeInTheDocument()
  await user.click(section.getByRole('button', { name: 'Reset filters' }))
  expect(section.getByRole('combobox', { name: 'Platform' })).toHaveValue('')
  expect(section.getByRole('combobox', { name: 'Month' })).toHaveValue('')
  expect(section.getByRole('status')).toHaveTextContent('3 games')
  expect(router.state.location.search).toBe('')
})

it('retains upcoming filter selection in the URL for browser Back', () => {
  renderApp(['/?upcomingPlatform=PC&upcomingMonth=2026-12'])
  const section = within(screen.getByRole('region', { name: 'Upcoming releases' }))
  expect(section.getByRole('combobox', { name: 'Platform' })).toHaveValue('PC')
  expect(section.getByRole('combobox', { name: 'Month' })).toHaveValue('2026-12')
})
