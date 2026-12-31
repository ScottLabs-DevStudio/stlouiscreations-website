// Mobile hero layout check at 390x844: `npm run check:hero-mobile -- <url>`.
//
// <url> is the home page to test (default http://localhost:3000/); a Vercel
// share link works for protected previews. Needs a Chromium build:
// `npx playwright install chromium`. Exits 1 on any failed check.
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:3000/";
const viewport = { width: 390, height: 844 };
const DISCLOSURE = "AI-generated concept render, not a photo of a real St. Louis Creations order.";

const browser = await chromium.launch();
const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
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

const image = await hero.locator("picture img").evaluate((img) => {
  const source = Array.from(img.parentElement.querySelectorAll("source")).find((candidate) =>
    candidate.srcset.split(",").some((entry) => img.currentSrc.endsWith(entry.trim().split(" ")[0])),
  );
  return {
    currentSrc: img.currentSrc,
    imgSize: [Number(img.getAttribute("width")), Number(img.getAttribute("height"))],
    sourceSize: source ? [Number(source.getAttribute("width")), Number(source.getAttribute("height"))] : null,
    natural: [img.naturalWidth, img.naturalHeight],
  };
});
check(image.currentSrc.includes("/hero-mobile-"), `mobile crop is selected (${image.currentSrc.split("/").pop()})`);
check(String(image.sourceSize) === "1080,1350", `selected <source> reports 1080x1350 (${image.sourceSize})`);
check(String(image.imgSize) === "1080,1350", `<img> reports 1080x1350 (${image.imgSize})`);
check(Math.abs(image.natural[0] / image.natural[1] - 0.8) < 0.01, `decoded image is 4:5 (${image.natural.join("x")})`);

const caption = page.getByText(DISCLOSURE, { exact: true });
await caption.scrollIntoViewIfNeeded();
await caption.evaluate((node) => node.scrollIntoView({ block: "end" }));
await page.waitForTimeout(300);
const captionBox = await caption.boundingBox();
const launcherBox = await page.getByRole("button", { name: "Open contact options" }).boundingBox();
const intersects =
  captionBox && launcherBox
    ? captionBox.x < launcherBox.x + launcherBox.width &&
      launcherBox.x < captionBox.x + captionBox.width &&
      captionBox.y < launcherBox.y + launcherBox.height &&
      launcherBox.y < captionBox.y + captionBox.height
    : true;
const textRight = await caption.evaluate((node) => {
  const range = document.createRange();
  range.selectNodeContents(node);
  return Math.max(...Array.from(range.getClientRects(), (rect) => rect.right));
});
check(!intersects, "caption box does not intersect the chat button with the caption at the bottom edge");
check(launcherBox !== null && textRight <= launcherBox.x, `caption text ends left of the chat button (${Math.round(textRight)} <= ${launcherBox ? Math.round(launcherBox.x) : "?"})`);

await browser.close();
if (failures.length) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
