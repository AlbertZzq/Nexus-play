import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'

beforeEach(() => localStorage.clear())

it('saves a game from details and restores its playing status after reload', async () => {
  const user = userEvent.setup()
  const first = renderApp(['/games/elden-ring'])
  await user.selectOptions(screen.getByRole('combobox', { name: 'Elden Ring collection status' }), 'playing')
  first.unmount()
  renderApp(['/library'])
  const card = screen.getByRole('article', { name: 'Elden Ring' })
  const status = within(card).getByRole('combobox', { name: 'Elden Ring collection status' })
  expect(status).toHaveValue('playing')
  await user.selectOptions(status, 'completed')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by status' }), 'playing')
  expect(screen.queryByRole('article', { name: 'Elden Ring' })).not.toBeInTheDocument()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by status' }), 'completed')
  expect(screen.getByRole('article', { name: 'Elden Ring' })).toBeVisible()
})

it('discovers games, compares two games and finds a wishlisted game in My Library', async () => {
  const user = userEvent.setup()
  renderApp(['/games/elden-ring'])
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to comparison' }))
  await user.click(screen.getByRole('link', { name: 'View comparison' }))
  await user.selectOptions(screen.getByLabelText('Add a game'), 'balatro')
  expect(screen.getByRole('heading', { name: 'Balatro' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to wishlist' }))
  await user.click(screen.getByRole('link', { name: 'My Library' }))
  await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by status' }), 'wishlist')
  expect(screen.getByRole('article', { name: 'Elden Ring' })).toBeVisible()
})

it.each(['grid', 'list'])('toggles a wishlist entry in the %s catalogue without leaving its filtered results', async view => {
  const user = userEvent.setup()
  const { router } = renderApp(['/games?q=Elden&platform=PC&sort=name&view=' + view])
  const location = router.state.location
  const card = within(screen.getByRole('article', { name: 'Elden Ring' }))
  const add = () => card.getByRole('button', { name: 'Add Elden Ring to wishlist', pressed: false })
  const remove = () => card.getByRole('button', { name: 'Remove Elden Ring from wishlist', pressed: true })
  vi.mocked(window.scrollTo).mockClear()
  await user.click(add())
  expect(remove()).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(add()).toHaveFocus()
  await user.click(add())
  expect(card.getByRole('button', { name: 'Add Elden Ring to comparison', pressed: false })).toBeEnabled()
  expect(router.state.location).toBe(location)
  expect(window.scrollTo).not.toHaveBeenCalled()
  await user.click(screen.getByRole('link', { name: 'My Library' }))
  await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by status' }), 'wishlist')
  expect(screen.getByRole('article', { name: 'Elden Ring' })).toBeVisible()
})

it('keeps owned, playing and completed games in their current collections when browsing Games', () => {
  const saved = { 'elden-ring': 'owned', balatro: 'playing', terraria: 'completed' }
  localStorage.setItem('nexusplay-p2-library', JSON.stringify(saved))
  renderApp(['/games'])
  for (const title of ['Elden Ring', 'Balatro', 'Terraria']) {
    const card = within(screen.getByRole('article', { name: title }))
    expect(card.getByText('In My Library')).toBeVisible()
    expect(card.queryByRole('button', { name: /wishlist/i })).toBeNull()
  }
  expect(JSON.parse(localStorage.getItem('nexusplay-p2-library')!)).toEqual(saved)
})
