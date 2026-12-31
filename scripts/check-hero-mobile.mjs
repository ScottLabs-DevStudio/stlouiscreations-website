// Mobile hero layout check at 390x844: `npm run check:hero-mobile -- <url>`.
//
// <url> is the home page to test (default http://localhost:3000/); a Vercel
// share link works for protected previews. Needs a Chromium build:
// `npx playwright install chromium`. Exits 1 on any failed check.
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:3000/";
const viewport = { width: 390, height: 844 };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
const heroRequests = [];
page.on("request", (request) => {
  if (request.url().includes("/images/hero/")) heroRequests.push(request.url().split("/").pop());
});
await page.goto(url, { waitUntil: "networkidle" });

const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${message}`);
  if (!ok) failures.push(message);
};

const hero = page.locator("section").first();
for (const name of ["Start a Quote", "Browse the Shop"]) {
  const box = await hero.getByRole("link", { name }).boundingBox();
  check(box !== null && box.y + box.height <= viewport.height, `"${name}" ends above y=${viewport.height} (bottom ${box ? Math.round(box.y + box.height) : "missing"})`);
}

const image = await hero.locator("picture img:visible").evaluate((img) => {
  const source = Array.from(img.parentElement.querySelectorAll("source")).find((candidate) =>
    candidate.srcset.split(",").some((entry) => img.currentSrc.endsWith(entry.trim().split(" ")[0])),
  );
  return {
    currentSrc: img.currentSrc,
    art: img.dataset.heroArt,
    alt: img.alt,
    imgSize: [Number(img.getAttribute("width")), Number(img.getAttribute("height"))],
    sourceSize: source ? [Number(source.getAttribute("width")), Number(source.getAttribute("height"))] : null,
    natural: [img.naturalWidth, img.naturalHeight],
  };
});
check(image.currentSrc.includes("/hero-mobile-"), `mobile crop is selected (${image.currentSrc.split("/").pop()})`);
check(image.art === "option-d-mobile.webp", `visible hero image is the Option D mobile crop (${image.art})`);
check(/3D printer nozzle/i.test(image.alt), `mobile alt describes Option D (${image.alt.slice(0, 48)}...)`);
check(
  heroRequests.length > 0 && heroRequests.every((file) => file.startsWith("hero-mobile-")),
  `only mobile hero files load (${heroRequests.join(", ")})`,
);
check(String(image.sourceSize) === "1080,1350", `selected <source> reports 1080x1350 (${image.sourceSize})`);
check(String(image.imgSize) === "1080,1350", `<img> reports 1080x1350 (${image.imgSize})`);
check(Math.abs(image.natural[0] / image.natural[1] - 0.8) < 0.01, `decoded image is 4:5 (${image.natural.join("x")})`);

const order = await hero.evaluate((section) => {
  const top = (node) => (node ? Math.round(node.getBoundingClientRect().top + window.scrollY) : null);
  const ctas = Array.from(section.querySelectorAll("a")).find((link) => link.textContent.includes("Start a Quote"));
  return [
    ["H1", top(section.querySelector("h1"))],
    ["subhead", top(section.querySelector("h1 + p"))],
    ["chips", top(section.querySelector("ul"))],
    ["CTAs", top(ctas)],
    ["image", top(section.querySelector("picture"))],
  ];
});
const tops = order.map(([, y]) => y);
check(
  tops.every((y, i) => y !== null && (i === 0 || y > tops[i - 1])),
  `reading order is H1, subhead, chips, CTAs, image (${order.map(([name, y]) => `${name} ${y}`).join(", ")})`,
);

const caption = await page.evaluate(() => /AI-generated|concept render|not a photo of a real/i.test(document.body.innerText));
check(!caption, "no AI-render caption is on the page");
const afterImage = await hero.locator("picture").first().evaluate((picture) => picture.parentElement.nextElementSibling?.outerHTML ?? null);
check(afterImage === null, "nothing follows the hero image in the copy column");

await browser.close();
if (failures.length) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
