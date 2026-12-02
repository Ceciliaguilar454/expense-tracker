/** Port: today's date as YYYY-MM-DD (lets tests control "today"). */
export interface Clock {
  today(): string;
}

/** Port: generator of unique ids for new expenses. */
export interface IdGenerator {
  next(): string;
}
