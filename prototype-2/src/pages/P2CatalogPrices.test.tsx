import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

describe('desktop catalogue and price details', () => {
  it('keeps the same sourced Terraria price from the sorted library through details and back', async () => {
    const user = userEvent.setup()
    renderApp(['/games?platform=PC&sort=price-asc&q=Terraria'])
    const card = screen.getByRole('article', { name: 'Terraria' })
    expect(within(card).getByText('From CA$10.99')).toBeVisible()
    expect(within(card).getByText(/GOG · PC · Regular price record/)).toBeVisible()
    await user.click(within(card).getByRole('link', { name: 'Terraria' }))
    const panel = screen.getByRole('complementary', { name: 'Prices' })
    expect(within(panel).getByText('From CA$10.99')).toBeVisible()
    expect(within(panel).getByText(/Tracked historical low: CA\$4.39 · Humble Store/)).toBeVisible()
    expect(within(panel).getByText(/Steam historical low: CA\$5.49/)).toBeVisible()
    const records = within(panel).getByRole('region', { name: 'Store price records' })
    expect(within(records).getByText('CA$12.99')).toBeVisible()
    expect(within(records).getAllByText('CA$10.99')).toHaveLength(2)
    const promotions = within(panel).getByRole('region', { name: 'Recorded promotions' })
    expect(within(promotions).getAllByRole('listitem')).toHaveLength(3)
    await user.click(screen.getByRole('link', { name: /Back to Games/ }))
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue('price-asc')
  })

  it('shows a single sourced observation when both Portal 2 historical lows match', () => {
    renderApp(['/games/portal-2?platform=PC'])
    const history = screen.getByRole('region', { name: 'Price history' })
    expect(history).toHaveTextContent(/Tracked historical low.*Steam historical low/i)
    expect(history.textContent?.match(/CA\$1\.14/g)).toHaveLength(1)
    expect(history.textContent?.match(/2019-06-26/g)).toHaveLength(1)
    expect(within(history).getByRole('link', { name: /IsThereAnyDeal/ })).toHaveAttribute('href', 'https://isthereanydeal.com/game/portal-2/history/')
    const promotions = screen.getByRole('region', { name: 'Recorded promotions' })
    const rows = within(promotions).getAllByRole('listitem')
    expect(rows.map(row => row.querySelector('time')?.dateTime)).toEqual(['2026-10-01', '2016-03-31'])
    for (const row of rows) {
      expect(row).toHaveTextContent('Observed')
      expect(within(row).getByRole('link', { name: /IsThereAnyDeal/ })).toBeVisible()
    }
  })

  it('keeps equal amounts with different observation dates separate', () => {
    renderApp(['/games/hades?platform=PC'])
    const history = screen.getByRole('region', { name: 'Price history' })
    expect(history.textContent?.match(/CA\$8\.12/g)).toHaveLength(2)
    expect(history).toHaveTextContent('2026-09-25')
    expect(history).toHaveTextContent('2025-09-17')
  })

  it('shows one empty history message with the recorded Nintendo store link for Hades', () => {
    renderApp(['/games/hades?platform=Nintendo'])
    const panel = screen.getByRole('complementary', { name: 'Prices' })
    const history = within(panel).getByRole('region', { name: 'Price history' })
    expect(within(panel).getAllByText(/^No verified/)).toHaveLength(1)
    expect(history).toHaveTextContent('No verified promotions or price history for Nintendo.')
    expect(within(history).getByRole('link', { name: /Nintendo Store/ })).toHaveAttribute('href', 'https://www.nintendo.com/en-ca/store/products/hades-switch/')
    expect(within(panel).queryByRole('region', { name: 'Recorded promotions' })).toBeNull()
  })

  it('keeps unknown Xbox quotes last in both sort directions and respects the URL on refresh', async () => {
    const user = userEvent.setup()
    const { router, unmount } = renderApp(['/games?platform=Xbox&sort=price-asc'])
    function amounts() {
      return screen.getAllByRole('article').map(card => {
        const amount = card.querySelector('.p2-library-price strong')?.textContent
        if (!amount) return null
        return amount === 'Free to play' ? 0 : Number(amount.replace('From CA$', ''))
      })
    }
    for (const [value, direction] of [['price-asc', 1], ['price-desc', -1]] as const) {
      await user.selectOptions(screen.getByRole('combobox', { name: 'Sort' }), value)
      const displayed = amounts()
      const known = displayed.filter((cents): cents is number => cents !== null)
      expect(known.length).toBeGreaterThan(1)
      expect(displayed.length).toBeGreaterThan(known.length)
      expect(displayed).toEqual([...known.sort((a, b) => direction * (a - b)), ...Array(displayed.length - known.length).fill(null)])
    }
    await user.click(within(screen.getByRole('article', { name: 'Elden Ring' })).getByRole('link', { name: 'Elden Ring' }))
    const { pathname, search } = router.state.location
    unmount()
    renderApp([pathname + search])
    let panel = screen.getByRole('complementary', { name: 'Prices' })
    expect(within(panel).getByText('No verified CAD price for Xbox.')).toBeVisible()
    expect(within(panel).queryByText('From CA$79.99')).not.toBeInTheDocument()
    await user.click(within(panel).getByRole('link', { name: 'PlayStation' }))
    panel = screen.getByRole('complementary', { name: 'Prices' })
    expect(within(panel).getByText('From CA$79.99')).toBeVisible()
    expect(within(panel).getByText('No verified promotions or price history for PlayStation.')).toBeVisible()
  })
})
