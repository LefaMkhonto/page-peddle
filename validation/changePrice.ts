import { z } from "zod";

export const ChangePriceSchema = z.object({
  Price: z
    .string()
    .min(1, { message: "Type in a value" })
    .refine((price) => !isNaN(parseFloat(price)), {
      message: "A number is required",
    })
    .refine((price) => parseFloat(price) > 0, {
      message: "Value must be a positive number",
    }),
});
