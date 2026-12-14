# Beckericher Markthalle: shared market preview

Open Lux Markt on foot during its gameplay opening hours and choose **Online-Markthalle**. This standalone counter sells one item at a fixed price from one shared stock. A player can take a short cashier shift, earn the price of later sales, and move previously bought unopened bags into the shared stock. The NPC handles existing stock whenever no shift is active. The NPC does not buy or generate stock automatically. Player and NPC sales use the same server transaction.

## Data ownership

The scratch preview uses integer **Marktpunkte**, 100 once per authenticated account in a separate market wallet. They cannot be exchanged for cash; this code never uses or writes the existing client-saved cash, profiles, purchases or games. Authentication validates the account identity, not proximity to the door; the current client-only world position is not a trusted backend input.

The three PostgREST RPCs derive identity from `auth.uid()`; callers do not send a user ID, price, proceeds, inventory or balance. Anonymous execution is not granted. The ledger, receipts and lease are private, with RLS enabled and no client table rights. Each request is unique per buyer and retries return the existing receipt. The single shop row serializes sales, stock changes and shift transitions. When a client disappears, its server-time lease expires within 30 seconds; an active market view renews it. A known transaction rejection never spends or replenishes stock.

The browser polls only while the panel is visible; a missing backend displays unavailable and does not create simulated balances or sales. A queued retry survives a reload in the same browser session while saving no balance locally.

## Before deployment

This is a preview, not production schema or game configuration. First run the migration and two independent account flows on an authorized isolated environment, verify explicit authenticated-only RPC grants and inaccessible ledger, and separately review migration against existing database configuration before any production change. Pay attention to starter credits, the fact that NPC stock does not self-restock, and the decision to offer a separate balance rather than accepting the existing client-maintained cash. Do not deploy only the frontend if the backend is intentionally still unavailable. Existing cloud-save behavior is out of scope.
