import { z } from "zod";

export const newPasswordSchema = z.object({
  Password: z.string().min(8, { message: "Minimum of 8 characters required" }),
});
