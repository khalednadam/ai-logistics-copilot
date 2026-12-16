import { db } from "@portside/db";
import { shipments } from "@portside/db/schema";
import { eq } from "drizzle-orm";

type Shipment = typeof shipments.$inferSelect;

export const getShipment = async (orderId: string): Promise<Shipment | null> => {
    const [shipment] = await db.
        select().
        from(shipments).
        where(eq(shipments.orderId, orderId)).
        limit(1);

    return shipment ?? null;
}