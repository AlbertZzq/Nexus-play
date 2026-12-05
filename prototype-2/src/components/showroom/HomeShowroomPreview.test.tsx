import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { P2DesktopContext } from '../../app/p2Desktop'
import { p2Games } from '../../data/p2Catalog'
import { P2HomeCollections } from '../games/P2HomeCollections'

afterEach(() => vi.unstubAllGlobals())

function renderHome(matches: boolean, desktopProject = true, url = '/') {
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))
  render(<MemoryRouter initialEntries={[url]}><P2DesktopContext.Provider value={desktopProject}>
    <P2HomeCollections popular={[]} genres={[]} />
  </P2DesktopContext.Provider></MemoryRouter>)
  return within(screen.getByRole('region', { name: '3D Game Showroom' }))
}

it('waits until the desktop preview is nearby and keeps selection accessible if WebGL is unavailable', async () => {
  let intersect!: (entries: { isIntersecting: boolean }[]) => void
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: typeof intersect) { intersect = callback }
    observe() {}
    disconnect() {}
  })
  const user = userEvent.setup()
  const panel = renderHome(true)
  expect(panel.getByRole('img')).toHaveAttribute('src', '/assets/p2-showroom-preview.png')
  expect(panel.queryByRole('region', { name: 'Interactive 3D gallery' })).toBeNull()
  act(() => intersect([{ isIntersecting: false }]))
  expect(panel.queryByRole('region', { name: 'Interactive 3D gallery' })).toBeNull()
  act(() => intersect([{ isIntersecting: true }]))
  expect(await panel.findByText('3D is unavailable. Choose a game below.')).toBeVisible()
  expect(panel.getByRole('presentation')).toHaveAttribute('src', '/assets/p2-showroom-preview.png')
  const select = panel.getByRole('combobox', { name: 'Preview game' })
  select.focus()
  await user.selectOptions(select, 'hades')
  expect(panel.getByRole('button', { name: 'View details for Hades' })).toBeVisible()
  expect(panel.getByText(/Steam|Metacritic/)).toBeVisible()
  expect(panel.getByText(p2Games.find(game => game.id === 'hades')!.platforms.join(' · '))).toBeVisible()
  expect(panel.getByRole('link', { name: 'Enter Showroom' })).toHaveAttribute('href', '/showroom?game=hades')
})

it.each([[false, true], [true, false]])('keeps the existing poster outside the desktop capability (%s, %s)', (matches, desktopProject) => {
  const panel = renderHome(matches, desktopProject)
  expect(panel.getByRole('img')).toHaveAttribute('src', '/assets/p2-showroom-preview.png')
  expect(panel.queryByRole('combobox')).toBeNull()
  expect(panel.getByRole('link', { name: 'Enter Showroom' })).toHaveAttribute('href', '/showroom')
})

it('restores games beyond the first shelf without changing which games share their shelf', () => {
  const game = p2Games[10]
  const panel = renderHome(true, true, '/?showroomGame=' + game.id)
  const select = panel.getByRole('combobox', { name: 'Preview game' })
  expect(select).toHaveValue(game.id)
  expect(within(select).getAllByRole('option').map(option => option.textContent)).toEqual(p2Games.slice(6, 12).map(item => item.title))
})
