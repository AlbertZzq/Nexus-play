import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'
import { p1Catalog } from '../data/p1Catalog'
import { introductionFor } from '../data/p1Introductions'
import { calendarDate, calendarEvents } from '../utils/p1Calendar'
import { selectP1News, p1Newsroom } from '../data/p1Newsroom'

it('renders a full overview without depending on a review score', () => {
  renderApp(['/release-games/eletta'])
  const copy = introductionFor('eletta')
  copy.overview.forEach(paragraph => expect(screen.getByText(paragraph)).toBeVisible())
  expect(screen.getByRole('link', { name: /Official game overview/ })).toHaveAttribute('href', copy.source.url)
  expect(screen.queryByRole('heading', { name: 'Related guides' })).not.toBeInTheDocument()
})

it('uses the same complete overview on the shared details route', () => {
  renderApp(['/games/portal-2'])
  expect(screen.getByText(/Return to Aperture Science as Chell/)).toHaveTextContent(introductionFor('portal-2').overview.join(' '))
  expect(screen.getByRole('link', { name: /Official overview · Portal 2/ })).toHaveAttribute('href', 'https://store.steampowered.com/app/620/')
})

it('keeps separate platform/store dates instead of borrowing another platform launch', () => {
  const fatal = p1Catalog.find(game => game.id === 'fatal-fury-city-of-the-wolves')!
  expect(calendarDate(fatal, 'Nintendo')).toBe('2026-10-22')
  expect(calendarDate(fatal, 'PC')).toBeNull()
  const dq = p1Catalog.find(game => game.id === 'dragon-quest-monsters-the-withered-world')!
  expect(calendarEvents(dq, 'PC').map(event => event.date)).toEqual(['2026-12-03', '2026-12-04'])
})

it('filters the calendar by platform and month and recovers from an empty month', async () => {
  const user = userEvent.setup()
  renderApp(['/calendar?platform=PC&month=2026-12'])
  const dq = screen.getByRole('article', { name: 'DRAGON QUEST MONSTERS: The Withered World' })
  await user.click(within(dq).getByText('Overview & platform launches'))
  expect(within(dq).getByText(/Dec 4, 2026/)).toBeVisible()
  expect(within(dq).getByRole('link', { name: /Full game overview/ })).toHaveAttribute('href', '/release-games/dragon-quest-monsters-the-withered-world?platform=PC')
  await user.clear(screen.getByLabelText('Release month'))
  await user.type(screen.getByLabelText('Release month'), '2027-01')
  expect(screen.getByRole('heading', { name: 'No releases found' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Show releases in/ }))
  expect(screen.queryByRole('heading', { name: 'No releases found' })).not.toBeInTheDocument()
})

it('sorts only dated reports, preserving undated source gaps and distinct article URLs', () => {
  const reports = selectP1News(new Date('2026-11-20'))
  expect(reports[0].id).toBe('news-mw4-launch')
  expect(reports.every((item, index) => index === 0 || item.publishedAt! <= reports[index - 1].publishedAt!)).toBe(true)
  expect(reports.some(item => item.id === 'news-star-wars-vehicles')).toBe(false)
  expect(new Set(p1Newsroom.map(item => item.sourceUrl)).size).toBe(p1Newsroom.length)
})

it('finds release-only games through the existing global search entry', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  await user.type(screen.getByRole('searchbox', { name: 'Search game titles' }), 'Eletta')
  await user.click(screen.getByRole('button', { name: 'Search games' }))
  expect(screen.getByRole('heading', { name: 'Release catalogue' })).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Eletta' }))
  expect(router.state.location.pathname).toBe('/release-games/eletta')
  expect(screen.getByText(introductionFor('eletta').overview[0])).toBeVisible()
})

it('keeps the compatible /games route for release-only games fully written', () => {
  renderApp(['/games/eletta'])
  expect(screen.getByText(introductionFor('eletta').overview[0])).toBeVisible()
})
