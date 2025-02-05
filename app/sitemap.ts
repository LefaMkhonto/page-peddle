import { MetadataRoute } from "next";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

async function getRecords() {
  const records = await xata.db.Book.select([
    "name",
    "isbn",
    "price",
    "sold",
    "delivered",
    "date",
    "description",
    "condition",
    "authors",
  ]).getAll();
  return records;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fetch dynamic routes
  const posts = await getRecords();

  // Generate sitemap entries
  const wishlistEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/wishlist/${post.id}`,
    lastModified: post.xata.updatedAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const sellingBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/sellingBooks/${post.id}`,
    lastModified: post.xata.updatedAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const searchBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/search/${post.id}`,
    lastModified: post.xata.updatedAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const boughtBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/boughtBooks/${post.id}`,
    lastModified: post.xata.updatedAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
      //   lastModified: new Date(),
      //   changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/uploadBooks`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/sellingBooks`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/wishlist`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/chat`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/boughtBooks`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/accountDetails`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/accountDetails/changeEmail`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/accountDetails/changeUsername`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/search`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/login`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.4,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/sign-up`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.4,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/reset`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/logout`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/new-verification`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/new-password`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.2,
    },
    ...wishlistEntries,
    ...searchBooksEntries,
    ...boughtBooksEntries,
    ...sellingBooksEntries,
  ];
}
