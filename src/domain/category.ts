import { InvalidCategoryError } from './errors.ts';

/** The five expense categories of the system. */
export const CATEGORIES = [
  'alimentacion',
  'transporte',
  'educacion',
  'salud',
  'entretenimiento',
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

/** Normalises the input and checks that it is one of the five categories. */
export function parseCategory(value: string): Category {
  const normalised = value.trim().toLowerCase();
  if (!isCategory(normalised)) {
    throw new InvalidCategoryError(
      `La categoría "${value}" no existe. Categorías válidas: ${CATEGORIES.join(', ')}.`,
    );
  }
  return normalised;
}
