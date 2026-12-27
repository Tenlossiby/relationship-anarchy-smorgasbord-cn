type ImageBrowser = Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> & { standalone?: boolean };

// An ignored download attribute can strand a Home Screen app on the raw PNG.
// iPadOS also requests desktop pages using a Mac user agent.
export function needsImagePreview(browser: ImageBrowser) {
  return browser.standalone === true ||
    /iPhone|iPad|iPod/i.test(browser.userAgent) ||
    (browser.maxTouchPoints > 1 && (browser.platform === 'MacIntel' || /Macintosh/.test(browser.userAgent)));
}
