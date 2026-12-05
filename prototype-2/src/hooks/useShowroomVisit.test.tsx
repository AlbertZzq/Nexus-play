import { useEffect } from 'react'
import { MemoryRouter, Route, Routes, useLocation, Link } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { useShowroomVisit } from './useShowroomVisit'
import { safeP2ReturnTo, returnLabel } from '../utils/p2ReturnContext'

const pose = { yaw: -112, pitch: 29, zoom: 121 }

function Origin() {
  const { initialGame, initialView, readViewRef, openDetails } = useShowroomVisit('home', true)
  useEffect(() => { readViewRef.current = () => pose }, [readViewRef])
  return <button onClick={() => openDetails('hades')}>{initialGame ?? 'Preview'} {initialView?.yaw}</button>
}

function Details() {
  const location = useLocation()
  return <Link to={safeP2ReturnTo(new URLSearchParams(location.search).get('returnTo'))}
    state={{ showroomVisit: location.state.showroomVisit, restoreScroll: 0 }}>Back to Home</Link>
}

it('returns from the central preview case to the same game and camera', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><Routes><Route path="/" element={<Origin />} /><Route path="/games/hades" element={<Details />} /></Routes></MemoryRouter>)
  await user.click(screen.getByRole('button', { name: 'Preview' }))
  await user.click(await screen.findByRole('link', { name: 'Back to Home' }))
  expect(await screen.findByRole('button', { name: 'hades -112' })).toBeVisible()
})

it('only accepts known game IDs for a homepage showroom return', () => {
  expect(safeP2ReturnTo('/?showroomGame=hades')).toBe('/?showroomGame=hades')
  expect(returnLabel('/?showroomGame=hades')).toBe('Home')
  for (const path of ['/?next=https://example.org', '/?showroomGame=unknown', '//example.org/?showroomGame=hades'])
    expect(safeP2ReturnTo(path)).toBe('/games')
})
