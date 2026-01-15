# New Textbook Delivery Fee Implementation

## Summary

Successfully replaced the platform service fee model with a weight-based flat delivery fee system for new textbook orders. This implementation applies **ONLY to new textbooks**, not second-hand books.

## Changes Overview

### 1. Delivery Fee Calculation Utility (`lib/delivery-fee.ts`)

Created a new utility module with the following functionality:

- **Constants**:
  - `AVERAGE_BOOK_WEIGHT_KG = 1` - Average weight per book
  - `MAX_AUTOMATED_WEIGHT_KG = 15` - Maximum weight for automated handling
  - `DELIVERY_PRICING_MODEL = "TCG_NATIONAL_ECONOMY_FLAT"` - Model identifier

- **Weight-Based Pricing Tiers**:
  - 0-2 kg: R120
  - 2-5 kg: R180
  - 5-10 kg: R260
  - 10-15 kg: R340
  - > 15 kg: Requires manual admin handling (throws error)

- **Functions**:
  - `calculateDeliveryFee(totalWeightKg)` - Returns delivery fee for given weight
  - `calculateEstimatedWeight(numberOfBooks)` - Estimates weight from book count
  - `calculateNewBookDeliveryFee(numberOfBooks)` - Main function returning fee, weight, and model

### 2. Backend Changes

#### `actions/new-book-checkout.ts`

- Removed: Service fee calculation (`serviceFee = total * 0.1`)
- Kept: Transaction fee (R11.5)
- Added: Delivery fee calculation based on number of books
- Updated: Transaction creation to use `agentFee: deliveryFee` (agent fee covers delivery)
- Imports: Added `calculateNewBookDeliveryFee` utility

#### `actions/create-new-book-order.ts`

- Removed: `serviceFee` (10% of subtotal)
- Kept: `transactionFee` (R11.5)
- Added: Delivery fee calculation using book count
- Updated: Order creation to save delivery metadata:
  - `deliveryFee` - The calculated flat fee
  - `estimatedTotalWeightKg` - Total estimated weight
  - `deliveryPricingModel` - Pricing model identifier
- Updated: Email payload to include `deliveryFee` and `transactionFee`
- Changed: Total calculation to `subtotal + deliveryFee + transactionFee`

### 3. Database Schema Changes

#### `src/drizzle/db/schema.ts`

Added three new columns to `newBookOrders` table:

```typescript
deliveryFee: numeric("delivery_fee", { precision: 10, scale: 2 });
estimatedTotalWeightKg: numeric("estimated_total_weight_kg", {
  precision: 10,
  scale: 2,
});
deliveryPricingModel: text("delivery_pricing_model");
```

#### Migration File

- Generated: `drizzle/0001_complex_natasha_romanoff.sql`
- Manual migration: `drizzle/migrations/add-delivery-fee-columns.sql` (with comments)

### 4. Frontend Changes

#### `components/common/CartItems.tsx`

- Removed: Service fee (10%) calculation
- Kept: Transaction fee (R11.5)
- Added: Delivery fee calculation based on total book quantity
- Updated: Price breakdown popover to show:
  - Books total
  - Delivery fee
  - Transaction fee (R10 + VAT)
  - Total (books + delivery + transaction fee)
- Changed: Main total display to show `checkoutTotal`

#### `components/common/OrderedNewBookDetail.tsx`

- Added: `deliveryFee` and `estimatedTotalWeightKg` to `OrderData` interface
- Removed: `serviceFee` calculation
- Kept: `transactionFee` (R11.5)
- Updated: Price breakdown section to display:
  - Books total
  - Delivery fee
  - Transaction fee (R10 + VAT)
  - Total

### 5. API Routes

#### `app/api/database/orders/getNewBookOrderByOrderId/route.ts`

Added delivery fields to the select query:

- `deliveryFee`
- `estimatedTotalWeightKg`
- `deliveryPricingModel`

## Payment Calculation Formula

### Old Model (Removed for New Books)

```
subtotal = books total
serviceFee = subtotal × 0.1
transactionFee = 11.5
total = subtotal + serviceFee + transactionFee
```

### New Model (New Books Only)

```
subtotal = books total
deliveryFee = calculateDeliveryFee(numberOfBooks)
transactionFee = 11.5
total = subtotal + deliveryFee + transactionFee
```

**Note**: The `agentFee` in the Tradesafe transaction is set to the `deliveryFee` amount, as this is used to cover the delivery costs.

## Key Implementation Details

1. **Backend-Only Logic**: Delivery fee tiers are calculated server-side only. Customers see a single "Delivery Fee" line item.

2. **Deterministic Pricing**: All delivery fees are fixed based on book count, not dynamic courier quotes.

3. **Data Persistence**: All orders store delivery metadata for auditing and reporting.

4. **Type Safety**: Numeric values are converted to strings for Drizzle ORM compatibility.

5. **No Second-Hand Impact**: All changes are scoped to new textbook orders only.

## Testing Checklist

- [ ] Cart shows delivery fee instead of service fee
- [ ] Checkout calculates correct delivery fee based on book count
- [ ] Order creation saves delivery metadata
- [ ] Order details page displays delivery fee correctly
- [ ] Orders list shows correct totals
- [ ] Email notifications include delivery fee
- [ ] Database migration applied successfully
- [ ] Orders >15kg are rejected with appropriate error
- [ ] Second-hand book orders unaffected

## Database Migration

To apply the schema changes to production:

```bash
# Run the generated migration
npx drizzle-kit push

# Or manually apply
psql -d your_database < drizzle/migrations/add-delivery-fee-columns.sql
```

## Courier Details

- **Courier**: The Courier Guy
- **Service**: National Economy Road
- **Pickup**: Fixed origin address (warehouse/admin location)
- **Dispatch**: Scheduled (e.g., weekly)
- **Tracking**: Delivery link provided in order record

## Future Enhancements

1. Dynamic weight-based pricing if average book weight varies
2. Admin dashboard for delivery fee configuration
3. Integration with courier API for real-time tracking
4. Support for international deliveries
5. Bulk order discounts on delivery fees
