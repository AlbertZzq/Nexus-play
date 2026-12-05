import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

describe('standalone Prototype 1 routes', () => {
  it('renders the editorial home', () => {
    renderApp(['/'])
    expect(screen.getByRole('heading', { level: 1, name: 'Grand Theft Auto VI' })).toBeVisible()
  })

  it('renders the Games route', () => {
    renderApp(['/games'])
    expect(screen.getByRole('heading', { level: 1, name: 'Games' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Release calendar' })).toBeVisible()
  })

  it('renders a released-game detail', () => {
    renderApp(['/games/elden-ring'])
    expect(screen.getByRole('heading', { level: 1, name: 'Elden Ring' })).toBeVisible()
  })

  it('renders the guide library', () => {
    renderApp(['/guides'])
    expect(screen.getByRole('heading', { level: 1, name: 'Guides' })).toBeVisible()
  })
})

it('puts dated news before a recent-only carousel and links images to the original stories', () => {
  renderApp(['/'])
  const news = screen.getByRole('region', { name: 'Featured news' })
  const recent = screen.getByRole('region', { name: 'Recent releases' })
  const spotlight = screen.getByRole('region', { name: 'Release spotlight' })
  expect(spotlight.nextElementSibling).toBe(news)
  expect(news.nextElementSibling).toBe(recent)
  const articles = within(news).getAllByRole('article')
  expect(articles).toHaveLength(3)
  expect(within(articles[0]).getByRole('heading')).toHaveTextContent('Modern Warfare 4 details its campaign, multiplayer maps and DMZ')
  expect(within(articles[1]).getByRole('heading')).toHaveTextContent('Tales of Eternia')
  expect(within(articles[2]).getByRole('heading')).toHaveTextContent('Star Wars')
  for (const article of articles) {
    const card = within(article)
    const image = card.getByRole('link', { name: /Read original article/ })
    const headline = card.getByRole('heading').querySelector('a')
    expect(image).toHaveAttribute('href', headline?.getAttribute('href'))
  }
  expect(within(recent).queryByText('Coming soon')).not.toBeInTheDocument()
  expect(within(recent).queryByText('Player review data: Not available')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'View Grand Theft Auto VI details' })).toHaveAttribute('href', '/release-games/grand-theft-auto-vi')
})

it('shows the news lead and useful release/update categories', () => {
  renderApp(['/news'])
  expect(screen.getByRole('heading', { level: 1, name: 'News' })).toBeVisible()
  expect(within(screen.getByRole('group', { name: 'News categories' })).getByRole('button', { name: 'Updates' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Latest published stories' })).not.toBeInTheDocument()
  const articles = screen.getAllByRole('article')
  expect(within(articles[0]).getByRole('heading')).toHaveTextContent('Modern Warfare 4 details its campaign, multiplayer maps and DMZ')
  expect(within(articles[0]).getByText('Call of Duty')).toBeVisible()
  expect(articles[0].querySelector('time')).toHaveAttribute('dateTime', '2026-10-23T12:00:00-07:00')
})

it('offers official trailer selection without replacing the editorial homepage', async () => {
  const user = userEvent.setup()
  renderApp(['/'])
  expect(screen.getByRole('heading', { level: 1, name: 'Grand Theft Auto VI' })).toBeVisible()
  const spotlight = within(screen.getByRole('region', { name: 'Official game trailers' }))
  expect(spotlight.getByRole('button', { name: 'Elden Ring' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(spotlight.getByRole('button', { name: 'Cyberpunk 2077' }))
  expect(spotlight.getByRole('button', { name: 'Cyberpunk 2077' })).toHaveAttribute('aria-pressed', 'true')
  expect(spotlight.getByRole('link', { name: 'View game details →' })).toHaveAttribute('href', '/games/cyberpunk-2077')
  expect(spotlight.getByRole('link', { name: 'Watch trailer ↗' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=8X2kIfS6fb8')
  await user.click(spotlight.getByRole('button', { name: /Trailer/ }))
  expect(spotlight.getByRole('button', { name: /Trailer/ })).toHaveAttribute('aria-pressed', 'true')
  await user.click(spotlight.getByRole('button', { name: /Trailer/ }))
  expect(spotlight.getByRole('button', { name: /Trailer/ })).toHaveAttribute('aria-pressed', 'false')
})
