import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { compareStorageKey } from '../components/compare/compareContext'
import { renderApp } from '../test/renderApp'

beforeEach(() => localStorage.clear())

function renderComparison(...ids: string[]) {
  localStorage.setItem(compareStorageKey, JSON.stringify(ids))
  renderApp(['/compare'])
}

it('lines up gameplay, platform-specific co-op and observed CAD prices for up to three games', async () => {
  const user = userEvent.setup()
  renderComparison('stardew-valley', 'terraria', 'hades')
  const summary = within(screen.getByRole('table', { name: 'At a glance' }))
  expect(summary.getAllByRole('columnheader').slice(1).map(cell => cell.textContent)).toEqual(['Stardew Valley', 'Terraria', 'Hades'])
  function cells(label: RegExp) {
    return within(summary.getByRole('row', { name: label })).getAllByRole('cell')
  }
  expect(cells(/^Gameplay/)[0]).toHaveTextContent(/farming/i)
  expect(cells(/^Gameplay/)[1]).toHaveTextContent(/sandbox/i)
  expect(cells(/^Co-op/)[0]).toHaveTextContent(/local.*online co-op/i)
  expect(cells(/^Co-op/)[1]).toHaveTextContent(/online co-op/i)
  expect(cells(/^Co-op/)[1]).not.toHaveTextContent(/local/i)
  expect(cells(/^Co-op/)[1]).toHaveTextContent('PC')
  expect(cells(/^Co-op/)[2]).toHaveTextContent(/no co-op/i)
  expect(cells(/^CAD price/)[1]).toHaveTextContent('CA$10.99')
  expect(cells(/^CAD price/)[1]).toHaveTextContent(/PC.*2026-10-25/)
  await user.selectOptions(screen.getByLabelText('Terraria price platform'), 'Xbox')
  expect(cells(/^Co-op/)[1]).toHaveTextContent(/local.*online co-op/i)
  expect(cells(/^Co-op/)[1]).toHaveTextContent('Xbox')
  expect(cells(/^CAD price/)[1]).toHaveTextContent(/no verified CAD price for Xbox/i)
})

it('matches equal PC user scores independently of counts and console coverage', async () => {
  const user = userEvent.setup()
  renderComparison('stardew-valley', 'terraria')
  const scoreRow = () => screen.queryByRole('row', { name: /^Metacritic user score.*PC/i })
  const matched = scoreRow()!
  expect(matched).toHaveTextContent(/match/i)
  expect(within(matched).getAllByRole('cell').map(cell => cell.textContent)).toEqual(['8.8/10', '8.8/10'])
  const steam = screen.getByRole('row', { name: /^Steam positive reviews.*PC/i })
  expect(steam).toHaveTextContent(/differs/i)
  expect(within(steam).getAllByRole('cell').map(cell => cell.textContent)).toEqual(['98%', '97%'])
  await user.click(screen.getByLabelText('Differences only'))
  expect(scoreRow()).toBeNull()
  expect(within(screen.getByRole('table', { name: 'At a glance' })).getAllByRole('rowheader')).toHaveLength(3)
  expect(steam).toBeVisible()
  await user.click(screen.getByText('Rating sources and other platforms'))
  const records = screen.getByRole('region', { name: 'Rating records' })
  const pcSource = within(records).getByRole('link', { name: /Stardew Valley.*Metacritic.*PC/i })
  expect(pcSource).toHaveAttribute('href', 'https://www.metacritic.com/game/stardew-valley/user-reviews/?platform=pc')
  expect(pcSource.closest('li')).toHaveTextContent(/3,733.*2026-11-30/)
  expect(within(records).getByRole('link', { name: /Terraria.*Metacritic.*Xbox 360/i })).toBeVisible()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Add a game' }), 'super-mario-odyssey')
  const three = within(scoreRow()!).getAllByRole('cell')
  expect(three).toHaveLength(3)
  expect(three[2]).toHaveTextContent(/no verified score/i)
})
