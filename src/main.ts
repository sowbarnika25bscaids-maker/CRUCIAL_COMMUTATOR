import { GameLoop } from './core/GameLoop.ts';
import { InputManager } from './core/InputManager.ts';
import { DashboardScene } from './scenes/DashboardScene.ts';
import { LoadingScene } from './scenes/LoadingScene.ts';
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
  const input = new InputManager(window, canvas!);
  const scenes = new SceneManager();
  const loadingScene = new LoadingScene();
  let transitioned = false;

  await scenes.switchTo(loadingScene);

  const loop = new GameLoop(
    (dt) => {
      scenes.update(dt);
      if (
        !transitioned &&
        loadingScene.isComplete() &&
        (input.anyKeyPressed() || input.getPointer().clicked)
      ) {
        transitioned = true;
        void scenes.switchTo(new DashboardScene(input));
      }
      input.endFrame();
    },
    () => {
      scenes.render(ctx!);
    }
  );

  loop.start();
}

void bootstrap();
