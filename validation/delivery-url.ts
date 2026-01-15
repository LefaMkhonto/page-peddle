import { z } from "zod";

export const deliveryUrlSchema = z.object({
  DeliveryUrl: z.string().min(3, { message: "Must atleast be a string of 3" }),
});
