import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { p2Games, p2Genres } from '../data/p2Catalog'
import { renderApp } from '../test/renderApp'

it('opens and closes all genre links in place while keeping their catalogue counts and destinations', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  const section = within(screen.getByRole('region', { name: 'Browse by Genre' }))
  const cards = () => section.getAllByRole('link')
  expect(cards()).toHaveLength(8)
  const initialCards = cards()
  const toggle = section.getByRole('button', { name: 'Show all 16 genres', expanded: false })
  toggle.focus()
  await user.keyboard('{Enter}')
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toContainElement(cards()[15])
  expect(cards()).toHaveLength(p2Genres.length)
  for (const genre of p2Genres) {
    const card = section.getByRole('heading', { name: genre }).closest('a')!
    const count = p2Games.filter(game => game.genres.includes(genre)).length
    expect(card).toHaveAttribute('href', '/games?genre=' + encodeURIComponent(genre))
    expect(within(card).getByText(count + (count === 1 ? ' game' : ' games'))).toBeVisible()
  }
  await user.keyboard(' ')
  expect(toggle).toHaveFocus()
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(cards()).toEqual(initialCards)
  expect(router.state.location.pathname).toBe('/')
  expect(screen.getByRole('link', { name: /Enter Showroom/ })).toBeVisible()
})
