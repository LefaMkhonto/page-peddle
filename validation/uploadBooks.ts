import { z } from "zod";

export const uploadBookSchema = z.object({
  Isbn: z
    .string()
    .length(13, { message: "Must be of length 13" })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
  School: z
    .string({
      required_error: "Please select a language.",
    })
    .min(1, { message: "Please select a school." }),
  Price: z
    .string()
    .min(1, { message: "Type in a value" })
    .refine((price) => !isNaN(parseFloat(price)), {
      message: "A number is required",
    }),
});
