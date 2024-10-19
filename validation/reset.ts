import { z } from "zod";

export const resetSchema = z.object({
  Email: z.string().email({ message: "Please type in a valid email" }),
});
