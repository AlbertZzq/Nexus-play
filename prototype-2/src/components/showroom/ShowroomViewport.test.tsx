import { act, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { p2Games } from '../../data/p2Catalog'
import type { CameraView } from './cameraCommand'
import { createShowroom } from './createShowroom'
import { ShowroomViewport } from './ShowroomViewport'

vi.mock('./createShowroom', () => ({ createShowroom: vi.fn() }))
afterEach(() => vi.unstubAllGlobals())

it('keeps a single engine as callbacks and selection change and exposes the current camera', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  vi.stubGlobal('ResizeObserver', class {})
  const view = { yaw: 70, pitch: 15, zoom: 120 }
  const engine = { getView: () => view, setGames: vi.fn(), select: vi.fn(), dispose: vi.fn(), reset: vi.fn(), zoom: vi.fn(), rotate: vi.fn() }
  vi.mocked(createShowroom).mockReturnValue(engine)
  const games = p2Games.slice(0, 6)
  const readViewRef = createRef<() => CameraView | null>()
  const props = { desktop: true, preview: true, games, selectedId: games[0].id, cameraRef: null, readViewRef,
    initialView: view, onSelect: vi.fn(), onViewChange: vi.fn(), onOpenDetails: vi.fn() }
  const { rerender, unmount } = render(<ShowroomViewport {...props} />)
  await waitFor(() => expect(engine.select).toHaveBeenCalledWith(games[0].id))
  expect(readViewRef.current?.()).toEqual(view)
  const [, select, availability, report, options] = vi.mocked(createShowroom).mock.calls[0]
  expect(options).toMatchObject({ desktop: true, preview: true, initialView: view })
  const next = { ...props, selectedId: games[1].id, initialView: null, onSelect: vi.fn(), onViewChange: vi.fn(), onOpenDetails: vi.fn() }
  rerender(<ShowroomViewport {...next} />)
  select(games[1].id)
  report(view)
  options?.onOpenDetails?.(games[1].id)
  expect(next.onSelect).toHaveBeenCalledWith(games[1].id)
  expect(next.onViewChange).toHaveBeenCalledWith(view)
  expect(next.onOpenDetails).toHaveBeenCalledWith(games[1].id)
  expect(engine.select).toHaveBeenLastCalledWith(games[1].id)
  expect(engine.setGames).toHaveBeenCalledTimes(1)
  expect(createShowroom).toHaveBeenCalledTimes(1)
  act(() => options?.onHover?.(games[1].title))
  expect(screen.getByText(games[1].title)).toBeVisible()
  act(() => availability(false))
  expect(screen.getByRole('presentation')).toHaveAttribute('src', '/assets/p2-showroom-preview.png')
  act(() => availability(true))
  expect(screen.queryByRole('presentation')).toBeNull()
  unmount()
  expect(engine.dispose).toHaveBeenCalledTimes(1)
  expect(readViewRef.current).toBeNull()
})
