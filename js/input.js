export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.pointer = { x: 0, y: 0, down: false, justPressed: false };

    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
      if (!this.keys.has(key)) this.pressed.add(key);
      this.keys.add(key);
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.key.toLowerCase()));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pointer.down = false;
    });
    canvas.addEventListener('pointermove', (event) => this.setPointer(event));
    canvas.addEventListener('pointerdown', (event) => {
      this.setPointer(event);
      this.pointer.down = true;
      this.pointer.justPressed = true;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointerup', (event) => {
      this.setPointer(event);
      this.pointer.down = false;
    });
    canvas.addEventListener('pointercancel', () => { this.pointer.down = false; });
  }

  setPointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = (event.clientX - rect.left) * (960 / rect.width);
    this.pointer.y = (event.clientY - rect.top) * (600 / rect.height);
  }

  isDown(...keys) {
    return keys.some((key) => this.keys.has(key));
  }

  consumePressed(key) {
    const wasPressed = this.pressed.has(key);
    this.pressed.delete(key);
    return wasPressed;
  }

  clearFrame() {
    this.pressed.clear();
    this.pointer.justPressed = false;
  }
}
