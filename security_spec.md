# Security Specification: Cosmetics POS System

## Data Invariants
1. **Products Catalog (`products/{productId}`)**:
   - `id` and `barcode` must match formatting constraints.
   - Prices (`pricePieces`, `pricePack`, `priceBox`) and `stock` must be non-negative numbers.
   - Requires `id`, `nameAr`, `nameFr`, `pricePieces`, and `stock`.

2. **Sales Transactions (`sales/{saleId}`)**:
   - Sales are immutable after creation.
   - The timestamp of a sale must equal the server time (`request.time`).
   - Standard sales can only be written by authenticated users (Sellers/Admins).

3. **Remote Orders (`orders/{orderId}`)**:
   - Statuses must transition orderly: `pending` -> `approved` | `rejected`.
   - Once state is terminal (`approved` or `rejected`), it is locked against further edits.
   - Customers can create pending orders; only sellers/admins can approve or reject them.

4. **Store Configuration (`config/{configId}`)**:
   - Store settings can only be read or written by authenticated owners/admins.

---

## The "Dirty Dozen" Malicious Payloads
These payloads attempt to bypass normal app logic and should be rejected with `PERMISSION_DENIED` by our security rules:

1. **Payload 1: Product Creation with Blank Arabic Name**
   - Attempting to bypass strict name constraints inside the store inventory.
2. **Payload 2: Product Creation with Negative Price**
   - Setting a negative piece price to trick the billing system.
3. **Payload 3: Identity Spoofing (Sales Creation as Guest)**
   - Attempting to log a sale from a client that is not authenticated.
4. **Payload 4: Date Injection in Sale (Temporal Integrity Violation)**
   - Client trying to write `saleDate` as a custom future date instead of `request.time`.
5. **Payload 5: Price Injection on Completed Sale (State Corrupting)**
   - Trying to update a completed transaction ledger to change price.
6. **Payload 6: Unauthorized Order Approval**
   - An unauthenticated or guest user trying to set order status to `approved`.
7. **Payload 7: Post-Approval Status Toggle (Terminal State Lock Bypassing)**
   - Attempt to revert an already approved order back to `pending`.
8. **Payload 8: Self-Configuring Settings (Privilege Escalation)**
   - Guest modifying client logo or store owner name.
9. **Payload 9: ID Poisoning in Product Code**
   - Trying to push a 2MB system-breaking string for the product document ID.
10. **Payload 10: Value Poisoning of Inventory Stock**
    - Directly updating product stock levels to arbitrary large values as a customer.
11. **Payload 11: Sales Scraped Without Query Boundaries**
    - Running blanket queries on the `sales` ledger collection to extract raw history.
12. **Payload 12: Empty Sales Document Creation**
    - Bypassing strict schema checklist by submitting an empty object.
