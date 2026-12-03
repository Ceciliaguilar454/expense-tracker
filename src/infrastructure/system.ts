import { randomUUID } from 'node:crypto';
import type { Clock, IdGenerator } from '../application/ports/system-ports.ts';

/** Today's date in the computer's local time zone. */
export class SystemClock implements Clock {
  today(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }
}

export class UuidGenerator implements IdGenerator {
  next(): string {
    return randomUUID();
  }
}
