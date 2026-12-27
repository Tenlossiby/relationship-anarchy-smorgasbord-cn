import { expect, it } from 'vitest';
import { needsImagePreview } from '@/lib/imagePreview';

it.each([
  ['iPhone Safari', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)', 'iPhone', 5, false, true],
  ['iPad', 'Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X)', 'iPad', 5, false, true],
  ['desktop iPadOS', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 'MacIntel', 5, false, true],
  ['Home Screen', 'WebKit', '', 0, true, true],
  ['desktop Safari', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 'MacIntel', 0, false, false],
  ['Windows touchscreen', 'Mozilla/5.0 (Windows NT 10.0)', 'Win32', 10, false, false],
  ['Android', 'Mozilla/5.0 (Linux; Android 14)', 'Linux', 5, false, false],
] as const)('chooses the image saving flow for %s', (_, userAgent, platform, maxTouchPoints, standalone, expected) => {
  expect(needsImagePreview({ userAgent, platform, maxTouchPoints, standalone })).toBe(expected);
});
