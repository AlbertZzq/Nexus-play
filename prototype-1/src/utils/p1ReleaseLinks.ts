export function releaseLinkLabel(href: string): string {
  const { hostname, pathname, searchParams } = new URL(href)
  if (hostname === 'store.steampowered.com') return 'View on Steam'
  if (hostname === 'www.nintendo.com' && pathname.includes('/store/products/')) return 'View on Nintendo eShop'
  if ((hostname === 'www.youtube.com' && pathname === '/watch' && searchParams.has('v'))
    || (hostname === 'www.rockstargames.com' && pathname === '/VI/launch-trailer')) return 'Watch trailer'
  return 'Visit publisher site'
}
