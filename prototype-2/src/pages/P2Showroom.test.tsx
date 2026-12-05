import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

describe('Prototype 2 Showroom', () => {
  it('opens from navigation and updates the rating, platforms and details link when selecting another game', async () => {
    const user = userEvent.setup()
    renderApp(['/'])
    await user.click(screen.getByRole('link', { name: 'Showroom' }))
    expect(await screen.findByRole('heading', { level: 1, name: '3D Game Showroom' })).toBeVisible()
    const selection = screen.getByRole('region', { name: 'Selected game' })
    expect(within(selection).getByRole('heading', { name: 'Elden Ring' })).toBeVisible()
    const second = within(screen.getByRole('group', { name: 'Games on display' })).getAllByRole('button')[1]
    second.focus()
    await user.keyboard('{Enter}')
    expect(second).toHaveAttribute('aria-pressed', 'true')
    expect(within(selection).getByRole('heading', { name: second.textContent ?? '' })).toBeVisible()
    expect(within(selection).getByText(/Steam|Metacritic/)).toBeVisible()
    expect(within(selection).getByText('PC')).toBeVisible()
    const detail = within(selection).getByRole('link', { name: 'View game details' })
    const url = new URL((detail as HTMLAnchorElement).href)
    expect(url.pathname).toBe('/games/hades')
    expect(url.searchParams.get('returnTo')).toBe('/showroom?game=hades')
    await user.click(detail)
    expect(await screen.findByRole('heading', { level: 1, name: second.textContent ?? '' })).toBeVisible()
  })

  it('can browse beyond the first shelf on a direct visit', async () => {
    const user = userEvent.setup()
    renderApp(['/showroom'])
    await screen.findByRole('heading', { level: 1, name: '3D Game Showroom' })
    const gallery = screen.getByRole('group', { name: 'Games on display' })
    expect(within(gallery).getByRole('button', { name: 'Elden Ring' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Next shelf' }))
    expect(within(gallery).queryByRole('button', { name: 'Elden Ring' })).not.toBeInTheDocument()
    expect(within(gallery).getAllByRole('button')).toHaveLength(6)
    await user.click(screen.getByRole('button', { name: 'Previous shelf' }))
    expect(within(gallery).getByRole('button', { name: 'Elden Ring' })).toBeVisible()
  })
})

it('wraps between the first and last game and supports direct catalogue selection', async () => {
  const user = userEvent.setup()
  renderApp(['/showroom'])
  await screen.findByRole('heading', { name: '3D Game Showroom' })
  const select = screen.getByRole('combobox', { name: 'Select any game' })
  const options = within(select).getAllByRole('option')
  expect(options).toHaveLength(36)
  await user.click(screen.getByRole('button', { name: 'Previous game' }))
  expect((options[35] as HTMLOptionElement).selected).toBe(true)
  expect(screen.getByText('Shelf 6 of 6 · 36 games')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Next game' }))
  expect((options[0] as HTMLOptionElement).selected).toBe(true)
  await user.selectOptions(select, options[6])
  expect(screen.getByText('Shelf 2 of 6 · 36 games')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Previous game' }))
  expect((options[5] as HTMLOptionElement).selected).toBe(true)
  expect(screen.getByText('Shelf 1 of 6 · 36 games')).toBeVisible()
})
