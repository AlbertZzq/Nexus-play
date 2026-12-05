import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

beforeEach(() => localStorage.clear())

it('keeps editorial navigation and shares the comparison and library workflows', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/experience'])
  expect(screen.getByRole('heading', { name: 'NexusPlay Experience' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'News' })).toHaveAttribute('href', '/news')
  await user.click(screen.getByRole('link', { name: /Browse the shared catalogue/ }))
  expect(router.state.location.pathname).toBe('/games')
  await user.click(screen.getByRole('link', { name: /^Elden Ring$/ }))
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to comparison' }))
  await user.click(screen.getByRole('link', { name: 'View comparison' }))
  await user.selectOptions(screen.getByLabelText('Add a game'), 'hades')
  expect(screen.getByRole('heading', { name: 'Hades' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to wishlist' }))
  await user.click(screen.getByRole('link', { name: 'Experience' }))
  await user.click(screen.getByRole('link', { name: /My Library/ }))
  expect(screen.getByRole('article', { name: 'Elden Ring' })).toBeVisible()
})

it('makes the shared mobile controller available within Design A', async () => {
  const user = userEvent.setup()
  renderApp(['/mobile/a'])
  expect(await screen.findByRole('heading', { name: 'Find your next game' })).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Controller' }))
  expect(await screen.findByLabelText('Pairing code')).toBeVisible()
})

it('keeps the shared guides catalogue and search on the details return link', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/guides?catalog=shared&q=Elden+Ring'])
  await user.click(screen.getByRole('link', { name: /^Elden Ring$/ }))
  await user.click(screen.getByRole('link', { name: /Back to Guides/ }))
  const params = new URLSearchParams(router.state.location.search)
  expect(params.get('catalog')).toBe('shared')
  expect(params.get('q')).toBe('Elden Ring')
  expect(screen.getByRole('searchbox', { name: 'Search guides by game' })).toHaveValue('Elden Ring')
})

it('links shared details to shared guides and retains editorial release details', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/games/elden-ring'])
  await user.click(screen.getByRole('link', { name: /All guides for this game/ }))
  expect(router.state.location.search).toContain('catalog=shared')
  expect(screen.getByRole('link', { name: 'Editorial guides' })).toBeVisible()
  renderApp(['/release-games/elden-ring'])
  expect(screen.getByRole('heading', { name: 'Official stores and release calendar' })).toBeVisible()
})
