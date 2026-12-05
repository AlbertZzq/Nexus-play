import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'
import { safeP2ReturnTo } from '../utils/p2ReturnContext'

it('keeps the original 3D camera when following a similar game before returning', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  const showroomVisit = { origin: 'showroom', game: 'hades', view: { yaw: -105, pitch: 22, zoom: 120 }, scrollY: 340 }
  await act(async () => { await router.navigate('/games/hades?returnTo=' + encodeURIComponent('/showroom?game=hades'),
    { state: { showroomVisit, scrollY: 340 } }) })
  const related = await screen.findByRole('region', { name: 'Similar Games' })
  await user.click(within(related).getAllByRole('link')[0])
  await user.click(screen.getByRole('link', { name: /Back to Showroom/ }))
  expect(router.state.location.state).toMatchObject({ restoreScroll: 340, showroomVisit })
})

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {}).mockClear()
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(4000)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each([false, true])('returns from Portal 2 to the exact recommendation results and scroll (reload: %s)', async reload => {
  const user = userEvent.setup()
  const first = renderApp(['/recommendations?platform=PC&mode=Local+co-op&budget=20'])
  const titles = () => within(screen.getByRole('region', { name: 'Exact matches' })).getAllByRole('heading').map(heading => heading.textContent)
  const original = titles()
  vi.stubGlobal('scrollY', 578)
  await user.click(within(screen.getByRole('article', { name: 'Portal 2' })).getByRole('link', { name: 'Portal 2' }))
  if (reload) {
    const { pathname, search } = first.router.state.location
    first.unmount()
    localStorage.clear()
    renderApp([pathname + search])
  }
  await user.click(screen.getByRole('link', { name: /Back to Recommendations/ }))
  expect(screen.getByLabelText('Platform')).toHaveValue('PC')
  expect(screen.getByLabelText('Game mode')).toHaveValue('Local co-op')
  expect(screen.getByLabelText('Maximum budget (CAD)')).toHaveValue(20)
  expect(titles()).toEqual(original)
  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 578))
})

it('restores an expanded partial result opened with saved preferences', async () => {
  const user = userEvent.setup()
  localStorage.setItem('nexusplay-p2-recommendation-preferences-desktop', JSON.stringify({ platform: 'PC', mode: 'Local co-op', budget: '20' }))
  const first = renderApp(['/recommendations'])
  await user.click(screen.getByText(/^Partial matches \(/))
  await user.click(within(screen.getByRole('article', { name: 'Terraria' })).getByRole('link', { name: 'Terraria' }))
  const { pathname, search } = first.router.state.location
  first.unmount()
  localStorage.clear()
  renderApp([pathname + search])
  await user.click(screen.getByRole('link', { name: /Back to Recommendations/ }))
  expect(screen.getByLabelText('Platform')).toHaveValue('PC')
  expect(screen.getByRole('article', { name: 'Terraria' })).toBeVisible()
  expect(screen.getByText(/^Partial matches \(/).closest('details')).toHaveAttribute('open')
})

it('restores both comparison platforms, differences, selection, and the Games origin after refreshing', async () => {
  const user = userEvent.setup()
  const first = renderApp(['/games?view=list&sort=name'])
  await user.click(screen.getByRole('button', { name: 'Add Stardew Valley to comparison' }))
  await user.click(screen.getByRole('button', { name: 'Add Terraria to comparison' }))
  vi.stubGlobal('scrollY', 410)
  await user.click(screen.getByRole('button', { name: 'Compare games' }))
  await user.selectOptions(screen.getByLabelText('Stardew Valley price platform'), 'Nintendo')
  await user.selectOptions(screen.getByLabelText('Terraria price platform'), 'Xbox')
  await user.click(screen.getByLabelText('Differences only'))
  const compareLocation = first.router.state.location
  first.unmount()
  const compare = renderApp([compareLocation.pathname + compareLocation.search])
  expect(screen.getByRole('link', { name: /Back to Games/ })).toHaveAttribute('href', '/games?view=list&sort=name')
  vi.stubGlobal('scrollY', 720)
  await user.click(within(screen.getByRole('heading', { name: 'Terraria' })).getByRole('link'))
  const { pathname, search } = compare.router.state.location
  compare.unmount()
  renderApp([pathname + search])
  expect(within(screen.getByRole('complementary', { name: 'Prices' })).getByRole('link', { name: 'Xbox' })).toHaveAttribute('aria-current', 'page')
  await user.click(screen.getByRole('link', { name: /Back to Comparison/ }))
  expect(screen.getByLabelText('Stardew Valley price platform')).toHaveValue('Nintendo')
  expect(screen.getByLabelText('Terraria price platform')).toHaveValue('Xbox')
  expect(screen.getByLabelText('Differences only')).toBeChecked()
  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 720))
  await user.click(screen.getByRole('link', { name: /Back to Games/ }))
  expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue('name')
  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 410))
})

it('accepts only supported origins, preferences and platforms when resolving a detail return URL', () => {
  expect(safeP2ReturnTo('/recommendations?mode=invalid&budget=-1&platform=PC&next=https://example.org')).toBe('/recommendations?platform=PC')
  expect(safeP2ReturnTo('/compare?from=%2F%2Fexample.org&platform.terraria=unknown')).toBe('/compare')
  expect(safeP2ReturnTo('/compare?from=%2Fcompare')).toBe('/compare')
  for (const value of [undefined, '//example.org/compare', '/compare/detail', '/compare#outside', '/recommendations?mode=%', '/other']) {
    expect(safeP2ReturnTo(value)).toBe('/games')
  }
})

it('restores the selected Showroom game and shelf after refreshing details', async () => {
  const user = userEvent.setup()
  const first = renderApp(['/showroom'])
  await user.selectOptions(await screen.findByLabelText('Select any game'), 'portal-2')
  const shelf = screen.getByText(/Shelf [0-9]+ of/).textContent
  await user.click(screen.getByRole('link', { name: 'View game details' }))
  const { pathname, search } = first.router.state.location
  first.unmount()
  renderApp([pathname + search])
  await user.click(screen.getByRole('link', { name: /Back to Showroom/ }))
  expect(await screen.findByLabelText('Select any game')).toHaveValue('portal-2')
  expect(screen.getByText(shelf!)).toBeVisible()
})

it('restores Wishlist, genre, platform and list position after refreshing details', async () => {
  localStorage.setItem('nexusplay-p2-library', JSON.stringify({ 'portal-2': 'wishlist', hades: 'owned' }))
  const user = userEvent.setup()
  const first = renderApp(['/library'])
  await user.selectOptions(screen.getByLabelText('Filter by status'), 'wishlist')
  await user.selectOptions(screen.getByLabelText('Filter by genre'), 'Puzzle')
  await user.selectOptions(screen.getByLabelText('Filter by platform'), 'PC')
  vi.stubGlobal('scrollY', 451)
  await user.click(screen.getByRole('link', { name: 'Portal 2' }))
  const { pathname, search } = first.router.state.location
  first.unmount()
  renderApp([pathname + search])
  await user.click(screen.getByRole('link', { name: /Back to My Library/ }))
  expect(screen.getByLabelText('Filter by status')).toHaveValue('wishlist')
  expect(screen.getByLabelText('Filter by genre')).toHaveValue('Puzzle')
  expect(screen.getByLabelText('Filter by platform')).toHaveValue('PC')
  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 451))
})
