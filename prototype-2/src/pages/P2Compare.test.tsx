import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { desktopRatingsForGame } from '../data/p2DesktopContent'
import { p2ById, formatRating } from '../data/p2Catalog'
import { renderApp } from '../test/renderApp'

beforeEach(() => localStorage.clear())

it('keeps at most three distinct games and restores and edits the list after remounting', async () => {
  const user = userEvent.setup()
  const first = renderApp(['/games?view=list&sort=name'])
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to comparison' }))
  const tray = screen.getByRole('complementary', { name: 'Compare tray' })
  expect(within(tray).getByRole('button', { name: 'Compare games' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Add Balatro to comparison' }))
  await user.click(screen.getByRole('button', { name: 'Add Hades to comparison' }))
  expect(screen.getByRole('button', { name: 'Add Terraria to comparison' })).toBeDisabled()
  await user.click(within(tray).getByRole('button', { name: 'Compare games' }))
  expect(await screen.findByRole('heading', { name: 'Compare Games' })).toBeVisible()
  expect(screen.getByRole('link', { name: /Back to Games/ })).toHaveAttribute('href', '/games?view=list&sort=name')
  await user.click(screen.getByText('Rating sources and other platforms'))
  const userScore = desktopRatingsForGame(p2ById.get('elden-ring')!).find(rating => rating.source === 'Metacritic User Score')!
  const scoreLink = screen.getAllByRole('link').find(link => link.getAttribute('href') === userScore.url)
  expect(scoreLink).toHaveTextContent(formatRating(userScore))
  first.unmount()
  renderApp(['/compare'])
  expect(screen.getByRole('heading', { name: 'Elden Ring' })).toBeVisible()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Replace Elden Ring' }), 'terraria')
  expect(screen.queryByRole('heading', { name: 'Elden Ring' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Terraria' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Remove Hades' }))
  expect(screen.queryByRole('heading', { name: 'Hades' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(screen.getByText('Choose at least two games to compare.')).toBeVisible()
})

it('opens a real example and shows only different rows without losing selection', async () => {
  const user = userEvent.setup()
  renderApp(['/compare'])
  await user.click(screen.getByRole('button', { name: 'Compare Stardew Valley and Terraria' }))
  expect(screen.getByRole('heading', { name: 'Terraria' })).toBeVisible()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Replace Stardew Valley' }), 'balatro')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Replace Terraria' }), 'slay-the-spire')
  const modes = () => screen.queryByRole('rowheader', { name: /^Game modes/ })
  expect(modes()).toBeVisible()
  await user.click(screen.getByLabelText('Differences only'))
  expect(modes()).toBeNull()
  expect(screen.getByRole('heading', { name: 'Balatro' })).toBeVisible()
  await user.selectOptions(screen.getByLabelText('Balatro price platform'), 'Xbox')
  expect(screen.getByLabelText('Balatro price platform')).toHaveValue('Xbox')
  await user.click(screen.getByLabelText('Differences only'))
  expect(modes()).toBeVisible()
})
