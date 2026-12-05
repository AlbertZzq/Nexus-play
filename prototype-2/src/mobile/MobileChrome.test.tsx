import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

it.each(['a', 'b'])('keeps the tools menu reachable without putting demo controls on the %s home screen', async design => {
  const user = userEvent.setup()
  renderApp(['/mobile/' + design])
  const menu = await screen.findByRole('button', { name: 'Site menu' })
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  await user.click(menu)
  const tools = within(screen.getByRole('navigation', { name: 'Site menu' }))
  expect(tools.getByRole('link', { name: 'My Library' })).toHaveAttribute('href', '/library')
  expect(tools.getByRole('link', { name: 'Recommendations' })).toHaveAttribute('href', '/recommendations')
  expect(tools.getByRole('link', { name: '3D Showroom' })).toHaveAttribute('href', '/showroom')
  await user.keyboard('{Escape}')
  expect(menu).toHaveFocus()
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('link', { name: 'Classroom Demo' })).toBeNull()
})
