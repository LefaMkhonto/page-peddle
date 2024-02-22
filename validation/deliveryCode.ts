import { z } from "zod";

export const deliveryCodeSchema = z.object({
  Code: z
    .string()
    .length(10, { message: "Must be of length 10" })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
});
