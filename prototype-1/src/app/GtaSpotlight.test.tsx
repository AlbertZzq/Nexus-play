import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

it('makes the entire GTA spotlight one named same-tab link, including its artwork and CTA', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  const spotlight = within(screen.getByRole('region', { name: 'Release spotlight' }))
  const links = spotlight.getAllByRole('link')
  expect(links).toHaveLength(1)
  const link = spotlight.getByRole('link', { name: 'View Grand Theft Auto VI details' })
  expect(link).toHaveAttribute('href', '/release-games/grand-theft-auto-vi')
  expect(link).not.toHaveAttribute('target', '_blank')
  expect(within(link).getByText('Explore GTA VI')).toBeVisible()
  const artwork = within(link).getByRole('img', { name: /Jason and Lucia/ })
  expect(artwork).toHaveAttribute('src', '/assets/grand-theft-auto-vi-scene-1.jpg')
  await user.click(artwork)
  expect(router.state.location.pathname).toBe('/release-games/grand-theft-auto-vi')
})
