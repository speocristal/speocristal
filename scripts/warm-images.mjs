/**
 * Pre-generează variantele `/_next/image` după deploy, ca primul vizitator să nu
 * aștepte optimizarea pe server (cache-ul din `.next/cache/images` pornește gol).
 *
 * Utilizare: npm run warm:images -- https://galdaniel.online
 */

const base = new URL(process.argv[2] || process.env.SITE_URL || "https://galdaniel.online");
const ACCEPT = "image/webp,image/*,*/*;q=0.8";
const CONCURRENCY = 4;

function decode(value) {
  return value.replaceAll("&amp;", "&");
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: { accept: "text/html" } });
  if (!res.ok) {
    throw new Error(`${res.status} ${url}`);
  }
  return res.text();
}

function extractPageLinks(html) {
  const links = new Set(["/"]);
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (!href.startsWith("/_next") && !href.startsWith("/admin") && !href.startsWith("/api") && !/\.\w+$/.test(href)) {
      links.add(href);
    }
  }
  return [...links];
}

function extractImageUrls(html) {
  const urls = new Set();
  for (const [, attr] of html.matchAll(/(?:src|srcSet|srcset|imageSrcSet)="([^"]*\/_next\/image[^"]*)"/g)) {
    for (const part of decode(attr).split(",")) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate.includes("/_next/image")) {
        urls.add(new URL(candidate, base).href);
      }
    }
  }
  return urls;
}

async function runPool(items, worker) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length > 0) {
        await worker(queue.shift());
      }
    }),
  );
}

const home = await fetchHtml(base.href);
const pages = extractPageLinks(home);
const images = new Set();

for (const path of pages) {
  try {
    const html = path === "/" ? home : await fetchHtml(new URL(path, base).href);
    for (const url of extractImageUrls(html)) {
      images.add(url);
    }
  } catch (error) {
    console.warn(`! pagină: ${error.message}`);
  }
}

console.log(`${pages.length} pagini, ${images.size} variante de imagine`);

let miss = 0;
await runPool(images, async (url) => {
  const started = Date.now();
  try {
    const res = await fetch(url, { headers: { accept: ACCEPT } });
    await res.arrayBuffer();
    const cache = res.headers.get("x-nextjs-cache") ?? "-";
    if (cache !== "HIT") {
      miss += 1;
    }
    console.log(`${res.status} ${cache.padEnd(5)} ${String(Date.now() - started).padStart(5)}ms ${url}`);
  } catch (error) {
    console.warn(`! ${url}: ${error.message}`);
  }
});

console.log(`Gata: ${miss} variante generate acum, ${images.size - miss} erau deja în cache.`);
