import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

beforeEach(() => localStorage.clear())

it('keeps the artwork and CTA in one named GTA detail link', () => {
  renderApp(['/'])
  const banner = within(screen.getByRole('region', { name: 'Release spotlight' }))
  expect(banner.getByRole('heading', { name: 'Grand Theft Auto VI', level: 1 })).toBeVisible()
  const link = banner.getByRole('link', { name: 'View Grand Theft Auto VI details' })
  expect(within(link).getByText('Explore GTA VI')).toBeVisible()
  expect(within(link).getByRole('img')).toHaveAttribute('src', '/assets/grand-theft-auto-vi-scene-1.jpg')
  expect(banner.getAllByRole('link')).toHaveLength(1)
})

it('describes tool actions and opens a working comparison without naming an unselected matchup', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/experience'])
  const compare = screen.getByRole('link', { name: /^Compare/ })
  const library = screen.getByRole('link', { name: /^My Library/ })
  expect(compare).not.toHaveTextContent('Cyberpunk')
  expect(library).not.toHaveTextContent('Balatro')
  await user.click(compare)
  expect(router.state.location.pathname).toBe('/compare')
  await user.selectOptions(screen.getByLabelText('Add a game'), 'cyberpunk-2077')
  await user.selectOptions(screen.getByLabelText('Add a game'), 'marvels-spider-man')
  expect(screen.getByRole('heading', { name: 'Cyberpunk 2077' })).toBeVisible()
  expect(screen.getByRole('heading', { name: /Spider-Man Remastered/ })).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Experience' }))
  await user.click(screen.getByRole('link', { name: /^Compare/ }))
  expect(screen.getByRole('heading', { name: 'Cyberpunk 2077' })).toBeVisible()
})

it('gives GTA related games concrete editorial connections instead of platform overlap', () => {
  renderApp(['/release-games/grand-theft-auto-vi'])
  const related = within(screen.getByRole('region', { name: 'Similar games' }))
  expect(related.getByRole('link', { name: 'Cyberpunk 2077' })).toHaveAttribute('href', '/release-games/cyberpunk-2077')
  expect(related.getByRole('link', { name: "Marvel's Spider-Man" })).toHaveAttribute('href', '/release-games/marvels-spider-man')
  expect(related.getByRole('link', { name: 'The Witcher 3: Wild Hunt — Remastered' })).toBeVisible()
  expect(related.getAllByText(/Urban|modern city|character-driven/i)).toHaveLength(3)
  expect(related.queryByRole('link', { name: 'Hades' })).not.toBeInTheDocument()
})
