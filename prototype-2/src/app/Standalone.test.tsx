import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

describe('standalone Prototype 2 routes', () => {
  it('renders the released-game home and library', () => {
    renderApp(['/'])
    expect(screen.getByRole('heading', { level: 1, name: 'Elden Ring' })).toBeVisible()
    renderApp(['/games'])
    expect(screen.getByRole('heading', { level: 1, name: 'Games' })).toBeVisible()
    expect(screen.getByText('36 released games across PC, PlayStation, Xbox and Nintendo.')).toBeVisible()
  })

  it('opens every featured game on artwork and loads the trailer only on request', async () => {
    const user = userEvent.setup()
    renderApp(['/'])
    const featured = screen.getByRole('region', { name: 'Featured game media' })
    const stage = () => featured.querySelector('.p2-media-stage')!
    expect(stage().querySelector('img')).toHaveAttribute('src', '/assets/elden-ring-scene.jpg')
    expect(stage().querySelector('.p2-trailer-player')).toBeNull()
    await user.click(within(featured).getByRole('button', { name: 'Play trailer' }))
    expect(stage().querySelector('.p2-trailer-player')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show Terraria' }))
    const next = screen.getByRole('region', { name: 'Featured game media' })
    expect(next.querySelector('.p2-media-stage > img')).toHaveAttribute('src', '/assets/terraria-scene-1.jpg')
    expect(next.querySelector('.p2-trailer-player')).toBeNull()
  })

  it('renders a detail and guide route', () => {
    renderApp(['/games/elden-ring'])
    expect(screen.getByRole('heading', { level: 1, name: 'Elden Ring' })).toBeVisible()
    renderApp(['/guides'])
    expect(screen.getByRole('heading', { level: 1, name: 'Guides' })).toBeVisible()
  })
})
