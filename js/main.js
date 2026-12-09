import { Game } from './game.js';
import { Input } from './input.js';

const canvas = document.querySelector('#game-canvas');
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('The game canvas could not be found.');
}

const input = new Input(canvas);
const game = new Game(canvas, input);
game.startLoop();
