import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

it('carries calendar platform context to the matching release detail', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/calendar?platform=PC&month=2026-12'])
  const card = within(screen.getByRole('article', { name: 'DRAGON QUEST MONSTERS: The Withered World' }))
  await user.click(card.getByRole('link', { name: 'DRAGON QUEST MONSTERS: The Withered World' }))
  expect(router.state.location.pathname).toBe('/release-games/dragon-quest-monsters-the-withered-world')
  expect(router.state.location.search).toBe('?platform=PC')
  const overview = within(screen.getByRole('region', { name: 'Game overview' }))
  expect(overview.getByText('PC (Xbox on PC)')).toBeVisible()
  expect(overview.getByText('PC (Steam)')).toBeVisible()
  expect(overview.getByText('Dec 3, 2026')).toBeVisible()
  expect(overview.getByText('Dec 4, 2026')).toBeVisible()
})

it('returns to the exact P1 release list with browsing position retained', async () => {
  const user = userEvent.setup()
  const list = '/release-games?view=all&q=Hela&platform=PC'
  const { router } = renderApp([list])
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 680 })
  await user.click(screen.getByRole('link', { name: 'Hela: Of Mice & Magic' }))
  expect(router.state.location.state).toMatchObject({ p1ReturnTo: list, p1ScrollY: 680 })
  await user.click(screen.getByRole('link', { name: 'Back to release catalogue' }))
  expect(router.state.location.pathname + router.state.location.search).toBe(list)
  expect(router.state.location.state).toMatchObject({ restoreP1ScrollY: 680 })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
})

it('does not accept an external return address', () => {
  renderApp([{ pathname: '/release-games/eletta', state: { p1ReturnTo: 'https://example.com' } }])
  expect(screen.getByRole('link', { name: 'Back to release catalogue' })).toHaveAttribute('href', '/release-games')
})
