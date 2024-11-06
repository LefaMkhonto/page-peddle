import { z } from "zod";

export const changeUserNameSchema = z.object({
  Name: z
    .string({ required_error: "Please fill in a name" })
    .min(1, { message: "Please fill in a name" }) // Ensure the name is not empty
    .max(25, { message: "Name must contain a maximum of 25 characters" }),

  Surname: z
    .string({ required_error: "Please fill in a surname" })
    .min(1, { message: "Please fill in a name" }) // Ensure the surname is not empty
    .max(25, { message: "Surname must contain a maximum of 25 characters" }),
});
