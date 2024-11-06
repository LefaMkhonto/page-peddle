import { z } from "zod";

export const changeEmailsSchema = z.object({
  Email: z
    .string({ required_error: "Please fill in an email" })
    .email({ message: "Please type in a valid email" }),
});
