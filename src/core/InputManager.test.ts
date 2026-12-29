import { describe, expect, it, vi } from 'vitest';
import { InputManager } from './InputManager.ts';

function createMockWindow() {
  const listeners = new Map<string, (e: unknown) => void>();
  return {
    win: {
      addEventListener: vi.fn((type: string, cb: (e: unknown) => void) => {
        listeners.set(type, cb);
      }),
      removeEventListener: vi.fn()
    } as unknown as Window,
    emit: (type: string, event: unknown) => listeners.get(type)?.(event)
  };
}

describe('InputManager controls', () => {
  it('tracks keyboard press/release and ignores key repeat', () => {
    const { win, emit } = createMockWindow();
    const input = new InputManager(win);

    emit('keydown', { code: 'Space', repeat: false });
    expect(input.isDown('Space')).toBe(true);
    expect(input.wasPressed('Space')).toBe(true);

    input.endFrame();
    expect(input.wasPressed('Space')).toBe(false);

    // Repeat event should be ignored
    emit('keydown', { code: 'Space', repeat: true });
    expect(input.wasPressed('Space')).toBe(false);

    emit('keyup', { code: 'Space' });
    expect(input.isDown('Space')).toBe(false);
  });

  it('clears pointer click at end of frame', () => {
    const { win } = createMockWindow();
    const input = new InputManager(win);
    expect(input.getPointer().clicked).toBe(false);
    input.endFrame();
    expect(input.getPointer().clicked).toBe(false);
  });
});
