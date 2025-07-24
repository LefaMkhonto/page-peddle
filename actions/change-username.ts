"use server";

import * as z from "zod";
import { loginSchema } from "@/validation/login";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import bcrypt from "bcryptjs";
import { changeUserNameSchema } from "@/validation/changeUsername";
const xata = getXataClient();

export const changeUserName = async (
  Name: string,
  Surname: string,
  id: string
) => {
  const update = await xata.db.nextauth_users.update(id, {
    name: Name,
    surname: Surname,
  });
  return { success: true };
};
