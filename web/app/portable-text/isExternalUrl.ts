const OWN_HOSTS = ['bekk.christmas', 'www.bekk.christmas']

/** Om lenken går til et annet nettsted. Relative lenker, mailto og lenker til bekk.christmas er ikke eksterne. */
export const isExternalUrl = (href?: string) => {
  if (!href) return false
  try {
    const url = new URL(href)
    return (url.protocol === 'http:' || url.protocol === 'https:') && !OWN_HOSTS.includes(url.hostname)
  } catch {
    return false
  }
}
