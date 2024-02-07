import { z } from "zod";

export const signinLoginSchema = z.object({
  Email: z.string().email({ message: "Please type in a valid email" }),
  Password: z
    .string()
    .min(8, { message: "Must contain be a minimum of 8 character long" }),
});
