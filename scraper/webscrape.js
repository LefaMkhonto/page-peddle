// Polyfill File/Blob for environments where undici/webidl expects them (Node < 20)
// This must run before importing modules that may load undici.
import { Blob as NodeBlob } from "buffer";
if (typeof globalThis.File === "undefined") {
  globalThis.Blob = globalThis.Blob || NodeBlob;
  globalThis.File = class File extends globalThis.Blob {
    constructor(parts = [], filename = "", options = {}) {
      super(parts, options);
      this.name = filename;
      this.lastModified =
        options && options.lastModified ? options.lastModified : Date.now();
    }
  };
}

// Dynamically import modules after the polyfill so undici/webidl won't error at load time
const axiosModule = await import("axios");
const axios = axiosModule.default || axiosModule;
const cheerioModule = await import("cheerio");
const { load } = cheerioModule;
const fs = await import("fs/promises");
const path = await import("path");
const { fileURLToPath } = await import("url");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// /c:/Users/User/Desktop/Coding practice/NextJs/page-peddle/page-peddle/scraper/webscrape.js
// Usage: run `npm install axios cheerio` then `node webscrape.js`
// Output: creates books.json in the same folder

const BASE = "https://www.vanschaik.com";
const PAGINATION_STEP = 20;
// Scrape list pages up to productsstart = 25000
const MAX_PRODUCTS_START = 50000;

function productsStartOf(url) {
  try {
    const u = new URL(url, BASE);
    // productsstart query param is used by this site; default to 0 if missing
    const v = parseInt(u.searchParams.get("productsstart") || "0", 10);
    return Number.isFinite(v) ? v : 0;
  } catch {
    return Infinity;
  }
}

// Wrap the hoisted crawlListPage so we automatically enqueue the next
// /product/?action=product&productsstart=<n+20> page after each list page is processed.
const _origCrawlListPage =
  typeof crawlListPage === "function" ? crawlListPage : null;
crawlListPage = async function (url) {
  if (_origCrawlListPage) await _origCrawlListPage(url);

  try {
    const u = new URL(url, BASE);
    if (u.pathname.startsWith("/product")) {
      // Force pagination to start at 25000 (if the page query is lower or missing)
      const cur = Math.max(
        25000,
        parseInt(u.searchParams.get("productsstart") || "0", 10) || 0
      );
      const next = cur + PAGINATION_STEP;
      const nextUrl = `${BASE}/product/?action=product&productsstart=${next}`;

      // Only enqueue next pages up to MAX_PRODUCTS_START
      if (next <= MAX_PRODUCTS_START) {
        // listQueue and visitedList are declared later in the file; they will exist at runtime.
        if (
          typeof visitedList !== "undefined" &&
          typeof listQueue !== "undefined"
        ) {
          if (!visitedList.has(nextUrl) && !listQueue.includes(nextUrl)) {
            listQueue.push(nextUrl);
          }
        }
      }
    }
  } catch {
    // ignore malformed URLs
  }
};
const START = BASE + "/product/?action=product&productsstart=0";
const OUTFILE = path.join(__dirname, "books-1.json");

const listQueue = [START];
const visitedList = new Set();
const bookLinks = new Set();
const visitedBooks = new Set();
const results = [];

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchHtml(url) {
  try {
    const res = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; scraper/1.0)" },
      timeout: 20000,
    });
    return res.data;
  } catch (e) {
    console.error("Fetch failed:", url, e.message);
    return null;
  }
}

function toAbsolute(href, base = BASE) {
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
}

function looksLikeBookSlug(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    // Accept /book/<slug> where slug is not empty and not index/list pages
    const parts = u.pathname.split("/").filter(Boolean); // e.g. ['book','slug']
    return parts[0] === "book" && parts.length === 2;
  } catch {
    return false;
  }
}

function looksLikeListPage(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (!u.pathname.startsWith("/book") && !u.pathname.startsWith("/product"))
      return false;
    // list pages: /book or /product or query page params or path like /book?page=2
    return (
      u.pathname === "/book" ||
      u.pathname === "/product" ||
      u.searchParams.has("page") ||
      u.searchParams.has("productsstart") ||
      /page/i.test(u.pathname)
    );
  } catch {
    return false;
  }
}

async function crawlListPage(url) {
  if (visitedList.has(url)) return;
  visitedList.add(url);
  const html = await fetchHtml(url);
  if (!html) return;
  const $ = load(html);

  $("a[href]").each((i, el) => {
    const raw = $(el).attr("href");
    const abs = toAbsolute(raw, BASE);
    if (!abs) return;
    if (looksLikeBookSlug(abs)) bookLinks.add(abs);
    if (looksLikeListPage(abs)) {
      // Only enqueue list pages that are within the productsstart limit
      const startVal = productsStartOf(abs);
      if (
        startVal <= MAX_PRODUCTS_START &&
        !visitedList.has(abs) &&
        !listQueue.includes(abs)
      ) {
        listQueue.push(abs);
      }
    }
  });

  // also check rel="next"
  const nextRel = $('a[rel="next"]').attr("href");
  if (nextRel) {
    const abs = toAbsolute(nextRel, url);
    if (abs) {
      const startVal = productsStartOf(abs);
      if (
        startVal <= MAX_PRODUCTS_START &&
        !visitedList.has(abs) &&
        !listQueue.includes(abs)
      )
        listQueue.push(abs);
    }
  }

  await delay(400); // be gentle
}

function parseInfoTable($) {
  const info = {};
  $(".info-table table tbody tr").each((i, tr) => {
    const key = $(tr).find("th").text().trim();
    const val = $(tr).find("td").text().trim();
    if (!key) return;
    info[key.replace(/\s+/g, " ").trim()] = val;
  });
  return info;
}

function extractPrice($) {
  // Prefer element with price text
  let priceEl = $(".price-tag .product_price_text").first();
  let txt = priceEl.text().trim();
  if (!txt) txt = $(".price-tag").text().trim();
  if (!txt) return null;
  const lower = txt.toLowerCase();
  if (lower.includes("out of stock") || priceEl.hasClass("not_available"))
    return null;
  // Normalize price to string (keep currency if present)
  // Remove excessive whitespace
  return txt.replace(/\s+/g, " ").trim();
}

async function scrapeBook(url) {
  if (visitedBooks.has(url)) return;
  visitedBooks.add(url);
  const html = await fetchHtml(url);
  if (!html) return;
  const $ = load(html);

  // Title fallbacks
  let title = $("h1").first().text().trim();
  if (!title)
    title =
      $('meta[property="og:title"]').attr("content") ||
      $("title").text().trim();

  const info = parseInfoTable($);
  // try keys
  const isbn = info["ISBN Number"] || info["ISBN"] || null;
  const publisher = info["Publisher"] || null;
  const price = extractPrice($);

  const record = {
    title: title || null,
    isbn: isbn || null,
    publisher: publisher || null,
    price: price === undefined ? null : price,
    link: url,
  };

  results.push(record);
}

async function main() {
  // Configure limits via environment variables (set MAX_LIST_PAGES and/or MAX_BOOKS).
  // If not set or invalid, defaults to unlimited (Infinity).
  const envMaxList = parseInt(process.env.MAX_LIST_PAGES || "", 10);
  const envMaxBooks = parseInt(process.env.MAX_BOOKS || "", 10);
  const MAX_LIST_PAGES =
    Number.isInteger(envMaxList) && envMaxList > 0 ? envMaxList : Infinity;
  const MAX_BOOKS =
    Number.isInteger(envMaxBooks) && envMaxBooks > 0 ? envMaxBooks : Infinity;

  let crawledLists = 0;

  // crawl list pages (pagination) until exhausted (breadth-first) or hit limit
  while (listQueue.length && crawledLists < MAX_LIST_PAGES) {
    const u = listQueue.shift();
    if (!u || visitedList.has(u)) continue;
    // Skip any list pages that exceed MAX_PRODUCTS_START just in case
    if (productsStartOf(u) > MAX_PRODUCTS_START) continue;
    console.log("Crawling list page:", u);
    await crawlListPage(u);
    crawledLists++;
  }

  console.log("Found book links:", bookLinks.size);

  // scrape up to MAX_BOOKS sequentially (safer). Can be parallelized if needed.
  let scraped = 0;
  // Use a snapshot array to avoid subtle iteration issues if the Set changes while scraping
  const bookArray = Array.from(bookLinks);
  for (const link of bookArray) {
    if (scraped >= MAX_BOOKS) break;
    await scrapeBook(link);
    scraped++;
  }

  try {
    await fs.writeFile(OUTFILE, JSON.stringify(results, null, 2), "utf8");
    console.log("Saved", results.length, "records to", OUTFILE);
  } catch (e) {
    console.error("Failed to write file:", e.message);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
