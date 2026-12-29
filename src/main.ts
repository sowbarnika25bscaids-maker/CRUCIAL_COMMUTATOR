import { GameLoop } from './core/GameLoop.ts';
import { InputManager } from './core/InputManager.ts';
import { BootScene } from './scenes/BootScene.ts';
import { SceneManager } from './scenes/SceneManager.ts';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
if (!canvas) {
  throw new Error('Missing #game-canvas element');
}

const ctx = canvas.getContext('2d');
if (!ctx) {
  throw new Error('Failed to acquire 2D rendering context');
}

async function bootstrap(): Promise<void> {
  const input = new InputManager();
  const scenes = new SceneManager();

  await scenes.switchTo(new BootScene());

  const loop = new GameLoop(
    (dt) => {
      scenes.update(dt);
      input.endFrame();
    },
    () => {
      scenes.render(ctx!);
    }
  );

  loop.start();
}

void bootstrap();
