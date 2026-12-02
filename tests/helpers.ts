import type { Clock, IdGenerator } from '../src/application/ports/system-ports.ts';

export const TODAY = '2026-12-15';

export class FixedClock implements Clock {
  today(): string {
    return TODAY;
  }
}

export class SequentialIds implements IdGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `exp-${this.counter}`;
  }
}
