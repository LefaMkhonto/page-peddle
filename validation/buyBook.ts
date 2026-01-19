import { z } from "zod";

export const buyBookSchema = z.object({
  Isbn: z
    .string()
    .refine((num) => num.length === 10 || num.length === 13, {
      message: "Must be of length 10 or 13",
    })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
  School: z
    .string({
      required_error: "Please select a language.",
    })
    .min(1, { message: "Please select a school." }),
});
