import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'
import { readSession, studyRecords } from '../utils/p2Study'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

it('starts an optional guided tour, uses real pages, and exits in place', async () => {
  const user = userEvent.setup()
  const { router } = renderApp(['/'])
  expect(screen.queryByRole('navigation', { name: 'Classroom demo steps' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Classroom Demo' }))
  await user.click(screen.getByRole('link', { name: 'Start desktop demo' }))
  const tour = screen.getByRole('navigation', { name: 'Classroom demo steps' })
  expect(within(tour).getByText('1 / 8')).toBeVisible()
  await user.click(within(tour).getByRole('link', { name: 'Next: Games' }))
  expect(router.state.location.pathname).toBe('/games')
  await user.click(within(tour).getByRole('link', { name: 'Next: Details' }))
  expect(await screen.findByRole('heading', { name: /^Elden Ring$/ })).toBeVisible()
  await user.click(within(tour).getByRole('link', { name: 'Next: Compare' }))
  expect(screen.getByRole('heading', { name: 'Compare Games' })).toBeVisible()
  await user.click(within(tour).getByRole('link', { name: '3D Showroom' }))
  await screen.findByRole('heading', { name: '3D Game Showroom' })
  expect(within(tour).getByRole('link', { name: 'Next: Mobile Controller' })).toHaveAttribute('target', '_blank')
  await user.click(within(tour).getByRole('button', { name: 'Exit demo' }))
  expect(router.state.location.pathname).toBe('/showroom')
  expect(screen.queryByRole('navigation', { name: 'Classroom demo steps' })).not.toBeInTheDocument()
})

it('offers a mobile demo entry and keeps its guide when browsing the selected design', async () => {
  const user = userEvent.setup()
  renderApp(['/mobile/b'])
  await user.click(await screen.findByRole('button', { name: 'Site menu' }))
  await user.click(await screen.findByRole('link', { name: 'Classroom Demo' }))
  await user.click(screen.getByRole('link', { name: 'Start mobile Design B demo' }))
  const tour = await screen.findByRole('navigation', { name: 'Classroom demo steps' })
  await user.click(within(tour).getByRole('link', { name: 'Next: Games' }))
  expect(await screen.findByRole('heading', { name: 'Discover' })).toBeVisible()
  expect(within(tour).getByText('2 / 8')).toBeVisible()
})

it('keeps demonstration actions out of an active study', async () => {
  const user = userEvent.setup()
  renderApp(['/study'])
  await user.type(screen.getByLabelText('Participant code'), 'P12')
  await user.click(screen.getByRole('button', { name: 'Start study' }))
  await user.click(screen.getByRole('button', { name: 'Start task' }))
  await user.click(screen.getByRole('link', { name: 'Classroom Demo' }))
  await user.click(screen.getByRole('link', { name: 'Start mobile Design A demo' }))
  const tour = await screen.findByRole('navigation', { name: 'Classroom demo steps' })
  await user.click(within(tour).getByRole('link', { name: 'Next: Games' }))
  await user.click(screen.getByRole('link', { name: /^Elden Ring$/ }))
  expect(await screen.findByRole('heading', { name: /^Elden Ring$/ })).toBeVisible()
  expect(readSession()?.run?.task).toBe('find')
  expect(studyRecords()).toEqual([])
  await user.click(within(tour).getByRole('button', { name: 'Exit demo' }))
  expect(screen.queryByRole('link', { name: 'Return to usability study' })).not.toBeInTheDocument()
})
