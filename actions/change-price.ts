"use server";

import { getXataClient } from "@/src/xata";
import gen from "@codedipper/random-code";
const xata = getXataClient();

export const changePrice = async (Price: string, postId: string) => {
  const priceChange = await xata.db.Book.update(postId, {
    price: parseFloat(Price),
  });
  return {
    success: true,
  };
};
