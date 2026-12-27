import { expect, it } from 'vitest';
import { STATUS_LABELS } from '@/types';

it.each(Object.entries(STATUS_LABELS))('keeps white text on %s at AA contrast', (_, { color }) => {
  const channels = color.slice(1).match(/../g)!.map(hex => {
    const c = parseInt(hex, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  expect(1.05 / (luminance + 0.05)).toBeGreaterThanOrEqual(4.5);
});
