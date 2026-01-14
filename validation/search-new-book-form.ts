import { z } from "zod";

export const buyNewBookSchema = z.object({
  Search: z.string().min(3, { message: "Must atleast be a string of 3" }),
});
