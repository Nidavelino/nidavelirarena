/**
 * One input state for keyboard, mouse and touch. Handlers only record state;
 * the game loop reads it once per frame.
 */
export class Input {
  private keys = new Set<string>();
  /** Touch joystick, -1..1. x = right, y = forward. */
  stickX = 0;
  stickY = 0;
  /** Camera turn accumulated since the last frame, in pixels. */
  lookX = 0;
  lookY = 0;
  attackHeld = false;
  jumpHeld = false;
  defendHeld = false;
  /** Seconds since the player last turned the camera by hand. */
  sinceLook = 99;
  private queue: number[] = [];
  /** Ability buttons held on the touch screen, as a bitmask. */
  touchHold = 0;
  onToggleLock: (() => void) | null = null;
  onTogglePause: (() => void) | null = null;

  private down = (e: KeyboardEvent) => {
    if (e.repeat) return;
    const c = e.code;
    if (c === "Space" || c.startsWith("Arrow")) e.preventDefault();
    this.keys.add(c);
    const digit = /^(Digit|Numpad)([1-5])$/.exec(c);
    if (digit?.[2]) this.queue.push(Number(digit[2]) - 1);
    if (c === "KeyT") this.onToggleLock?.();
    if (c === "KeyP" || c === "Escape") this.onTogglePause?.();
  };
  private up = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };
  private blur = () => {
    this.keys.clear();
    this.attackHeld = false;
    this.jumpHeld = false;
    this.defendHeld = false;
    this.stickX = 0;
    this.stickY = 0;
    this.touchHold = 0;
  };

  attach(): () => void {
    window.addEventListener("keydown", this.down);
    window.addEventListener("keyup", this.up);
    window.addEventListener("blur", this.blur);
    return () => {
      window.removeEventListener("keydown", this.down);
      window.removeEventListener("keyup", this.up);
      window.removeEventListener("blur", this.blur);
    };
  }

  private held(...codes: string[]): boolean {
    return codes.some((c) => this.keys.has(c));
  }

  /** Merged movement axes: forward and strafe (right positive), length <= 1. */
  axes(): { fwd: number; strafe: number } {
    let fwd = (this.held("KeyW", "ArrowUp") ? 1 : 0) - (this.held("KeyS", "ArrowDown") ? 1 : 0) + this.stickY;
    let strafe = (this.held("KeyD", "ArrowRight") ? 1 : 0) - (this.held("KeyA", "ArrowLeft") ? 1 : 0) + this.stickX;
    const len = Math.hypot(fwd, strafe);
    if (len > 1) {
      fwd /= len;
      strafe /= len;
    }
    return { fwd, strafe };
  }

  /** Camera turn from the Q and E keys: +1 turns right. */
  turnKeys(): number {
    return (this.held("KeyE") ? 1 : 0) - (this.held("KeyQ") ? 1 : 0);
  }

  attack(): boolean {
    return this.attackHeld || this.held("KeyJ", "KeyF");
  }

  jump(): boolean {
    return this.jumpHeld || this.held("Space");
  }

  /** The defense button: Shift, K or the touch button. */
  defend(): boolean {
    return this.defendHeld || this.held("ShiftLeft", "ShiftRight", "KeyK");
  }

  look(dx: number, dy: number): void {
    this.lookX += dx;
    this.lookY += dy;
    this.sinceLook = 0;
  }

  pressAbility(i: number): void {
    this.queue.push(i);
  }

  holdAbility(i: number, on: boolean): void {
    this.touchHold = on ? this.touchHold | (1 << i) : this.touchHold & ~(1 << i);
  }

  /** Bitmask of ability slots held down right now (keys 1 to 5 or buttons). */
  holdMask(): number {
    let m = this.touchHold;
    for (let i = 0; i < 5; i++) if (this.held(`Digit${i + 1}`, `Numpad${i + 1}`)) m |= 1 << i;
    return m;
  }

  /** The next ability pressed since the last frame, or -1. */
  takeAbility(): number {
    return this.queue.shift() ?? -1;
  }

  consumeLook(): { dx: number; dy: number } {
    const out = { dx: this.lookX, dy: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    return out;
  }
}
