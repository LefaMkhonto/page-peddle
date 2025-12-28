import { MetadataRoute } from "next";
import { books } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

async function getRecords() {
  const bookRecords = await db
    .select()
    .from(books)
    .where(eq(books.sold, false));

  return bookRecords;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fetch dynamic routes
  const posts = await getRecords();

  // Generate sitemap entries
  const wishlistEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/wishlist/${post.id}`,
    lastModified: post.createdAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const sellingBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/uploaded-books/${post.id}`,
    lastModified: post.createdAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const searchBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/search/${post.id}`,
    lastModified: post.createdAt,
    // changeFrequency: "weekly",
    priority: 0.6,
  }));
  const boughtBooksEntries = posts.map((post) => ({
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/ordered-books/${post.id}`,
    lastModified: post.createdAt,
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
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/upload-books`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/upload-books`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/privacy-policy`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/terms-of-service`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/cookie-policy`,
      //   lastModified: new Date(),
      //   changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/safety-precautions`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.3,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/about-us`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.6,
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
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/ordered-books`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/account-details`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/account-details/change-email`,
      //   lastModified: new Date(),
      //   changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/account-details/change-username`,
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
