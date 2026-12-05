import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import { CompareProvider } from '../components/compare/CompareProvider'
import { LibraryProvider } from '../components/library/LibraryProvider'
import { MobileApp } from './MobileApp'

beforeEach(() => localStorage.clear())

it.each(['a', 'b'])('runs discover, filter, details and comparison in Design %s', async design => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/mobile/' + design]}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  await user.click(within(screen.getByRole('navigation', { name: 'Mobile navigation' })).getByRole('link', { name: 'Discover' }))
  await user.click(screen.getByRole('link', { name: 'Filters' }))
  await user.click(screen.getByRole('button', { name: 'PC' }))
  await user.click(screen.getByRole('button', { name: 'Apply filters' }))
  await user.type(screen.getByRole('searchbox'), 'Elden Ring')
  await user.click(screen.getByRole('link', { name: 'Elden Ring' }))
  expect(screen.getByRole('heading', { name: 'Elden Ring' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to comparison' }))
  await user.click(within(screen.getByRole('navigation', { name: 'Mobile navigation' })).getByRole('link', { name: 'Compare' }))
  await user.selectOptions(screen.getByLabelText('Add a game'), 'balatro')
  expect(screen.getByRole('heading', { name: 'Balatro' })).toBeVisible()
  await user.click(within(screen.getByRole('navigation', { name: 'Mobile navigation' })).getByRole('link', { name: 'Controller' }))
  expect(await screen.findByLabelText('Pairing code')).toBeVisible()
})

it('starts Design B with search and keeps quick platform and filter controls synchronized', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/mobile/b']}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  expect(screen.queryByRole('region', { name: 'Featured games carousel' })).not.toBeInTheDocument()
  const search = screen.getByRole('searchbox')
  await user.type(search, 'Elden{Enter}')
  expect(screen.getByRole('heading', { name: 'Discover' })).toBeVisible()
  expect(screen.getByRole('searchbox')).toHaveValue('Elden')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Quick platform' }), 'PC')
  await user.click(screen.getByRole('link', { name: 'Filters' }))
  expect(screen.getByRole('button', { name: 'PC' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('slider', { name: 'Minimum price' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Apply filters' }))
  expect(screen.getByRole('combobox', { name: 'Quick platform' })).toHaveValue('PC')
  await user.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(screen.getByRole('searchbox')).toHaveValue('')
  expect(screen.getByRole('combobox', { name: 'Quick platform' })).toHaveValue('PC')
})

it('leaves the filter screen out of back history after applying in Design A', async () => {
  const user = userEvent.setup()
  function BackButton() {
    const navigate = useNavigate()
    return <button type="button" onClick={() => { void navigate(-1) }}>Browser Back</button>
  }
  render(<MemoryRouter initialEntries={['/mobile/a']}>
    <BackButton />
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  expect(screen.getByRole('region', { name: 'Featured games carousel' })).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Discover games' }))
  await user.click(screen.getByRole('link', { name: 'Filters' }))
  await user.click(screen.getByRole('button', { name: 'PC' }))
  await user.click(screen.getByRole('button', { name: 'Apply filters' }))
  await user.click(screen.getByRole('button', { name: 'Browser Back' }))
  expect(screen.getByRole('heading', { name: 'Discover' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Filters' })).not.toBeInTheDocument()
})

it('returns from the comparison tray to the filtered Discover results', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/mobile/a/discover?q=Elden&platform=PC']}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  await user.click(screen.getByRole('button', { name: 'Add Elden Ring to comparison' }))
  const tray = screen.getByRole('complementary', { name: 'Compare tray' })
  await user.click(within(tray).getByRole('link', { name: 'Compare (1/3)' }))
  await user.click(screen.getByRole('link', { name: /Back to Discover/ }))
  expect(screen.getByRole('searchbox')).toHaveValue('Elden')
  expect(screen.getByText('1 game found')).toBeVisible()
})

it.each(['a', 'b'])('saves collection status and returns to the same filtered search in Design %s', async design => {
  const user = userEvent.setup()
  const base = '/mobile/' + design
  render(<MemoryRouter initialEntries={[base]}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  await user.click(screen.getByRole('link', { name: 'Discover games' }))
  await user.type(screen.getByRole('searchbox'), 'Elden')
  await user.click(screen.getByRole('link', { name: 'Elden Ring' }))
  const status = screen.getByRole('combobox', { name: 'Elden Ring collection status' })
  await user.selectOptions(status, 'playing')
  await user.click(screen.getByRole('link', { name: '← Discover' }))
  expect(screen.getByRole('searchbox')).toHaveValue('Elden')
  await user.click(screen.getByRole('link', { name: 'Elden Ring' }))
  expect(screen.getByRole('combobox', { name: 'Elden Ring collection status' })).toHaveValue('playing')
})

it.each(['a', 'b'])('applies a CAD price range and restores it on navigation in Design %s', async design => {
  const user = userEvent.setup()
  const base = '/mobile/' + design
  render(<MemoryRouter initialEntries={[base + '/discover?platform=PC']}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  await user.click(screen.getByRole('link', { name: 'Filters' }))
  await user.click(screen.getByRole('checkbox', { name: 'Set a price range' }))
  const min = screen.getByRole('slider', { name: 'Minimum price' })
  fireEvent.change(min, { target: { value: '60' } })
  expect(screen.getByText(/matching games?/)).toBeVisible()
  await user.click(screen.getByRole('link', { name: '← Discover' }))
  expect(screen.getByText(/CA\$60\.00.*CA\$60\.00/)).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Filters' }))
  expect(screen.getByRole('slider', { name: 'Minimum price' })).toHaveValue('60')
  expect(screen.getByRole('slider', { name: 'Price cap' })).toHaveValue('60')
})

it('returns from a compared title to the same mobile comparison', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/mobile/b/compare?q=Elden']}>
    <LibraryProvider><CompareProvider><Routes><Route path="/mobile/:design/*" element={<MobileApp />} /></Routes></CompareProvider></LibraryProvider>
  </MemoryRouter>)
  await user.selectOptions(screen.getByLabelText('Add a game'), 'elden-ring')
  await user.selectOptions(screen.getByLabelText('Add a game'), 'hades')
  await user.click(screen.getByRole('link', { name: 'Elden Ring' }))
  expect(screen.getByRole('link', { name: '← Compare' })).toHaveAttribute('href', '/mobile/b/compare?q=Elden')
  await user.click(screen.getByRole('link', { name: '← Compare' }))
  expect(screen.getByRole('heading', { name: 'Hades' })).toBeVisible()
})
