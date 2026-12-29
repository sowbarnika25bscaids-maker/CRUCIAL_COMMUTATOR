import { describe, expect, it } from 'vitest';
import { ViewportManager } from './ViewportManager.ts';

describe('ViewportManager responsive scaling', () => {
  it('adapts 16:9 canvas to multiple desktop screen sizes', () => {
    const viewport = new ViewportManager(960, 540);

    const hd = viewport.computeFit(1280, 720);
    expect(hd.width).toBe(1280);
    expect(hd.height).toBe(720);

    const fhd = viewport.computeFit(1920, 1080);
    expect(fhd.width).toBe(1920);
    expect(fhd.height).toBe(1080);

    const ultrawide = viewport.computeFit(2560, 1080);
    expect(ultrawide.width).toBe(1920);
    expect(ultrawide.height).toBe(1080);

    const compact = viewport.computeFit(800, 600);
    expect(compact.width).toBe(800);
    expect(compact.height).toBe(450);
  });
});
