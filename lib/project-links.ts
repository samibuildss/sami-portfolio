export function hasLiveLink(href: string) {
  return Boolean(href && href !== "#");
}
