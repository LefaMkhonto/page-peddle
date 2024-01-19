import { z } from "zod";

export const uploadBookSchema = z.object({
  Isbn: z
    .string()
    .length(13, { message: "Must be of length 13" })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
  School: z.string().min(1, { message: "Please select a school." }),
  Price: z
    .string()
    .min(1, { message: "Type in a value" })
    .refine((weight) => !isNaN(parseFloat(weight)), {
      message: "A number is required",
    }),
});
