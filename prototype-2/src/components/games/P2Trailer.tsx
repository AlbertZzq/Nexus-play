import { useEffect, useRef, useState } from 'react'

type Player = {
  mute(): void
  playVideo(): void
  pauseVideo(): void
  destroy(): void
}
type PlayerEvent = { target: Player }
type API = { Player: new (iframe: HTMLIFrameElement, options: { events: {
  onReady(event: PlayerEvent): void
  onError(): void
  onStateChange(event: PlayerEvent & { data: number }): void
} }) => Player }

const playerWindow = window as Window & { YT?: API; onYouTubeIframeAPIReady?: () => void }
let loading: Promise<API> | undefined

function loadPlayer() {
  if (playerWindow.YT?.Player) return Promise.resolve(playerWindow.YT)
  loading ??= new Promise<API>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    const previous = playerWindow.onYouTubeIframeAPIReady
    const fail = () => {
      clearTimeout(timeout)
      script.remove()
      loading = undefined
      playerWindow.onYouTubeIframeAPIReady = previous
      reject(new Error('YouTube player unavailable'))
    }
    const timeout = window.setTimeout(fail, 8000)
    script.onerror = fail
    playerWindow.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout)
      playerWindow.onYouTubeIframeAPIReady = previous
      if (playerWindow.YT?.Player) resolve(playerWindow.YT)
      else fail()
      previous?.()
    }
    document.head.append(script)
  })
  return loading
}

export function P2Trailer({ id, title, visible, onFailure }: {
  id: string; title: string; visible: boolean; onFailure(): void
}) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<Player | undefined>(undefined)
  const inView = useRef(visible)
  const [started, setStarted] = useState(visible)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    inView.current = visible
    if (!visible) player.current?.pauseVideo()
  }, [visible])

  useEffect(() => {
    if (!started && visible) {
      const frame = requestAnimationFrame(() => setStarted(true))
      return () => cancelAnimationFrame(frame)
    }
  }, [started, visible])

  useEffect(() => {
    if (!started) return
    const element = host.current
    if (!element) return
    let active = true
    const timeout = window.setTimeout(() => { if (active) onFailure() }, 11000)
    void loadPlayer().then(api => {
      if (!active) return
      const iframe = document.createElement('iframe')
      const params = new URLSearchParams({ enablejsapi: '1', origin: window.location.origin, playsinline: '1', rel: '0' })
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?' + params
      iframe.title = title + ' official trailer'
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      iframe.tabIndex = -1
      iframe.allowFullscreen = true
      iframe.referrerPolicy = 'strict-origin-when-cross-origin'
      element.append(iframe)
      player.current = new api.Player(iframe, { events: {
        onReady: ({ target }) => {
          if (!active) return
          clearTimeout(timeout)
          iframe.removeAttribute('tabindex')
          target.mute()
          setReady(true)
          if (inView.current) target.playVideo()
        },
        onError: () => { if (active) onFailure() },
        onStateChange: ({ data, target }) => {
          if (data === 1 && !inView.current) target.pauseVideo()
        },
      } })
    }).catch(() => { if (active) onFailure() })
    return () => {
      active = false
      clearTimeout(timeout)
      player.current?.destroy()
      player.current = undefined
      element.replaceChildren()
    }
  }, [id, onFailure, started, title])

  return <div ref={host} className="p2-trailer-player" data-ready={ready} />
}
