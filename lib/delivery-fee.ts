/**
 * Delivery Fee Calculation for New Textbook Orders
 * Courier: The Courier Guy - National Economy Road
 * Model: Weight-based flat rate pricing
 */

// Average weight per book in kilograms
export const AVERAGE_BOOK_WEIGHT_KG = 1;

// Maximum weight allowed for automated delivery fee calculation
export const MAX_AUTOMATED_WEIGHT_KG = 15;

// Delivery pricing model identifier
export const DELIVERY_PRICING_MODEL = "TCG_NATIONAL_ECONOMY_FLAT";

/**
 * Calculate delivery fee based on total parcel weight
 * @param totalWeightKg - Total estimated weight in kilograms
 * @returns Delivery fee in ZAR
 * @throws Error if weight exceeds maximum automated handling limit
 */
export function calculateDeliveryFee(totalWeightKg: number): number {
  if (totalWeightKg <= 0) {
    throw new Error("Total weight must be greater than 0");
  }

  if (totalWeightKg > MAX_AUTOMATED_WEIGHT_KG) {
    throw new Error(
      `Order weight (${totalWeightKg}kg) exceeds maximum automated limit (${MAX_AUTOMATED_WEIGHT_KG}kg). Manual admin handling required.`
    );
  }

  // Weight-based tier pricing
  if (totalWeightKg <= 2) {
    return 120;
  } else if (totalWeightKg <= 5) {
    return 180;
  } else if (totalWeightKg <= 10) {
    return 260;
  } else {
    // totalWeightKg <= 15
    return 340;
  }
}

/**
 * Calculate estimated total weight based on number of books
 * @param numberOfBooks - Total number of books in the order
 * @returns Estimated total weight in kilograms
 */
export function calculateEstimatedWeight(numberOfBooks: number): number {
  return numberOfBooks * AVERAGE_BOOK_WEIGHT_KG;
}

/**
 * Calculate delivery fee for a new book order
 * @param numberOfBooks - Total number of books in the order
 * @returns Object containing delivery fee and estimated weight
 */
export function calculateNewBookDeliveryFee(numberOfBooks: number): {
  deliveryFee: number;
  estimatedTotalWeightKg: number;
  deliveryPricingModel: string;
} {
  const estimatedTotalWeightKg = calculateEstimatedWeight(numberOfBooks);
  const deliveryFee = calculateDeliveryFee(estimatedTotalWeightKg);

  return {
    deliveryFee: Number(deliveryFee.toFixed(2)),
    estimatedTotalWeightKg: Number(estimatedTotalWeightKg.toFixed(2)),
    deliveryPricingModel: DELIVERY_PRICING_MODEL,
  };
}
