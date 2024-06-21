import { z } from "zod";

export const deliveryCodeSchema = z.object({
  Code: z.string().length(10, { message: "Must be of length 10" }),
});
