import { z } from "zod";
const MAX_FILE_SIZE = 5000000;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const uploadBookSchema = z.object({
  Isbn: z
    .string()
    .refine((num) => num.length === 10 || num.length === 13, {
      message: "ISBN must be either 10 or 13 characters long",
    })
    .refine((num) => !isNaN(parseFloat(num)), {
      message: "A number is required",
    }),
  School: z
    .string({
      required_error: "Please select a language.",
    })
    .min(1, { message: "Please select a school." }),
  Price: z
    .string()
    .min(1, { message: "Type in a value" })
    .refine((price) => !isNaN(parseFloat(price)), {
      message: "A number is required",
    }),
  Image1: z
    .any()
    .refine((files) => files?.length == 1, "Image is required.")
    .refine(
      (files) => files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ),
  Description: z
    .string()
    .min(1, {
      message: "Please add a description of the condition of your book.",
    })
    .max(200, { message: "Too many characters" }),
  // Image2: z
  //   .any()
  //   .refine((files) => files?.length == 1, "Image is required.")
  //   .refine(
  //     (files) => files?.[0]?.size <= MAX_FILE_SIZE,
  //     `Max file size is 5MB.`
  //   )
  //   .refine(
  //     (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
  //     ".jpg, .jpeg, .png and .webp files are accepted."
  //   ),
});
