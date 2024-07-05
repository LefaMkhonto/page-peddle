import { z } from "zod";

export const signinLoginSchema = z.object({
  Email: z.string().email({ message: "Please type in a valid email" }),
  Password: z
    .string()
    .min(8, { message: "Must contain be a minimum of 8 characters" }),
  Username: z
    .string()
    .max(25, { message: "Must contain a minimum of 25 characters" }),
});
