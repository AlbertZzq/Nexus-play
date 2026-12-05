import type { MouseEvent } from 'react'
import { useP2Desktop } from '../../app/p2Desktop'
import { p2Modes } from '../../utils/p2GamesQuery'
import { desktopRatingsForGame } from '../../data/p2DesktopContent'
import { supportsP2Mode } from '../../data/p2PlatformModes'
import { formatP2Price, formatP2PriceHistory, getP2PriceHistory, type P2Price } from '../../utils/p2Prices'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CompareToggle } from '../compare/CompareToggle'
import { WishlistToggle } from '../library/LibraryActions'
import { LocalImage } from '../common/LocalImage'
import { formatCad, formatRating, primaryRating, type P2Game } from '../../data/p2Catalog'
import type { Platform } from '../../data/types'
import { rememberGamesReturn, safeGamesReturnTo } from '../../utils/p2ReturnContext'

function sharedPrice(game: P2Game, platform: Platform | '') {
  const snapshots = game.currentPrices ?? []
  const target = platform || (game.platforms.includes('PC') ? 'PC' : game.basePrices[0]?.platform ?? snapshots[0]?.platform)
  const snapshot = snapshots.find(record => record.platform === target)
  const regular = game.basePrices.filter(record => record.platform === target)
  const price = snapshot ?? regular.find(record => record.store === 'Steam') ?? regular[0]
  return price && { ...price, label: snapshot ? 'Price snapshot' : 'Regular price' }
}

export function P2GameCard({ game, platform, desktopPrice }: { game: P2Game; platform: Platform | ''; desktopPrice?: P2Price }) {
  const desktop = useP2Desktop()
  const location = useLocation()
  const navigate = useNavigate()
  const backTo = safeGamesReturnTo(location.pathname === '/games' ? `/games${location.search}` : '/games')
  const platformFilter = platform || desktopPrice?.platform
  const detailParams = new URLSearchParams()
  if (platformFilter && game.platforms.some(platform => platform === platformFilter)) detailParams.set('platform', platformFilter)
  if (location.pathname === '/games') detailParams.set('returnTo', backTo)
  const detailPath = `/games/${game.slug}${detailParams.size ? `?${detailParams.toString()}` : ''}`
  const rating = desktop ? desktopRatingsForGame(game)[0] : primaryRating(game)
  const price = desktop ? desktopPrice : sharedPrice(game, platform)
  const pricePlatform = platform || (game.platforms.includes('PC') ? 'PC' : game.platforms[0])
  const modes = desktop ? p2Modes.filter(mode => supportsP2Mode(game, platform, mode)) : [...game.modes, ...(game.multiplayer ?? [])]

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (location.pathname === '/games') rememberGamesReturn(game.id, backTo, window.scrollY)
    navigate(detailPath, { state: { fromGames: backTo, scrollY: window.scrollY } })
  }
  return <article className="p2-game-card" aria-labelledby={`p2-game-${game.id}`}>
    <Link className="p2-card-cover" to={detailPath} state={{ fromGames: backTo }} onClick={open} aria-label={`View ${game.title}`} tabIndex={-1}>
      <LocalImage media={game.cover} fallbackAlt={`Artwork unavailable for ${game.title}`} />
    </Link>
    <div className="p2-card-body">
      <p className="p2-card-kicker">{game.primaryGenre}<span>{game.tags.slice(0, 2).join(' · ')}</span></p>
      <h3 id={`p2-game-${game.id}`}><Link to={detailPath} state={{ fromGames: backTo }} onClick={open}>{game.title}</Link></h3>
      <p className="p2-card-blurb">{game.cardBlurb}</p>
      <p className="p2-card-platforms">{game.platformDetails.join(' · ')}</p>
      <p className="p2-card-mode">{modes.join(' · ')}</p>
      <div className="p2-card-rating">
        {rating ? <><strong>{formatRating(rating)}</strong><span>{rating.source} · {rating.platform} · {rating.label} · {desktop && !rating.count ? 'Review count unavailable' : rating.countLabel + ' ratings'}</span></> : <span>No reliable player rating</span>}
      </div>
      <div className="p2-library-price">
        {price ? <>
          <strong>{desktopPrice ? formatP2Price(desktopPrice) : price.cents === 0 ? 'Free to play' : formatCad(price.cents)}</strong>
          <span>{price.store} · {price.platform} · {price.label}{desktopPrice && ' · ' + price.edition} · <time dateTime={price.checkedOn}>{price.checkedOn}</time></span>
          {desktopPrice && <span>{formatP2PriceHistory(getP2PriceHistory(game, desktopPrice.platform, desktopPrice.edition).low, desktopPrice.platform)}</span>}
        </> : <span>No verified CAD price{pricePlatform ? ' · ' + pricePlatform : ''}</span>}
      </div>
      <div className="p2-catalog-actions">
        <CompareToggle id={game.id} title={game.title} />
        {desktop && <WishlistToggle game={game} />}
      </div>
    </div>
  </article>
}
