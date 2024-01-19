import { z } from "zod";

export const buyBookSchema = z.object({
  Isbn: z.string().length(13, { message: "Must be of length 13" }),
});
