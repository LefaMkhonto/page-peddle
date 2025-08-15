import { z } from "zod";

export const bookNotFoundSchema = z.object({
  Isbn: z
    .string()
    .refine((num) => num.length === 10 || num.length === 13, {
      message: "ISBN must be either 10 or 13 characters long",
    })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
  Title: z.string({
    required_error: "Please select a school.",
  }),
});
