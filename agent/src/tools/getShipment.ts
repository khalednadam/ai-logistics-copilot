import type Anthropic from "@anthropic-ai/sdk";
import { db } from "@portside/db";
import { shipments } from "@portside/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

type Shipment = typeof shipments.$inferSelect;

export const GetShipmentInput = z.object({
    orderId: z.string().trim().min(1).describe('The order ID, digits only, e.g. "4412"'),
});

export const getShipmentTool: Anthropic.Tool = {
    name: "get_shipment",
    description:
        'Look up a single shipment by its order ID (e.g. "4412"). Returns the shipment\'s current status (such as in_transit or customs_hold), origin hub, destination country, carrier, tracking number, incoterm (DDP/DDU), declared value, estimated delivery date, and line items with HS codes and whether each contains a battery. Use this first whenever the user mentions a specific order, before answering questions about its status, delay, customs or contents. Only accepts an order ID, not a tracking number or merchant name; returns nothing if the order doesn\'t exist.',
    input_schema: z.toJSONSchema(GetShipmentInput) as Anthropic.Tool.InputSchema,
};

export const getShipment = async (orderId: string): Promise<Shipment | null> => {
    const [shipment] = await db.
        select().
        from(shipments).
        where(eq(shipments.orderId, orderId)).
        limit(1);

    return shipment ?? null;
}