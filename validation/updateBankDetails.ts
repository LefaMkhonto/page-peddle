import { z } from "zod";

export const updateBankDetailsSchema = z.object({
  AccountNumber: z.string().refine((num) => !isNaN(parseFloat(num)), {
    message: "A number is required",
  }),
  Bank: z
    .string({
      required_error: "Please select a bank.",
    })
    .min(1, { message: "Please select a bank." }),
  AccountType: z
    .string({
      required_error: "Please select an account type.",
    })
    .min(1, { message: "Please select an account type." }),
});
