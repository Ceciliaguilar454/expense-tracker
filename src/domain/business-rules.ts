/**
 * Values personalised from the author's identity card number.
 * ID card 8575796: D1 = 6 (last digit), D2 = 9 (second-to-last digit).
 * They are defined only here, in the core of the system.
 */
export const ID_CARD_LAST_DIGIT = 6; // D1
export const ID_CARD_SECOND_TO_LAST_DIGIT = 9; // D2

/** Alert threshold as a percentage of the budget: 70 + D1. */
export const ALERT_THRESHOLD_PERCENT = 70 + ID_CARD_LAST_DIGIT;

/** Maximum amount allowed for a single expense, in Bs: (D2 + 1) × 100. */
export const MAX_EXPENSE_AMOUNT = (ID_CARD_SECOND_TO_LAST_DIGIT + 1) * 100;
