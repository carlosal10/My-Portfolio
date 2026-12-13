import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Installation } from "../src/installations";

const installations: Installation[] = JSON.parse(readFileSync(new URL("../src/installation-data.json", import.meta.url), "utf8"));

test("installation filters stay separate from software filters", async ({ page }, testInfo) => {
  await page.goto("./");
  await expect(page.locator(".installation-card")).toHaveCount(6);
  await page.getByRole("group", { name: "Filter installations" }).getByRole("button", { name: "Security", exact: true }).click();
  await expect(page.locator(".installation-card")).toHaveCount(2);
  await expect(page.locator(".project-card")).toHaveCount(3);
  await page.getByRole("button", { name: "All installations", exact: true }).click();
  await expect(page.locator(".installation-card")).toHaveCount(6);
  await page.locator(".installation-grid").screenshot({ path: testInfo.outputPath("installations.png"), animations: "disabled", style: ".site-header { visibility: hidden; }" });
});

test("installation gallery wraps, selects thumbnails, and restores focus", async ({ page }, testInfo) => {
  await page.goto("./");
  const trigger = page.getByRole("button", { name: "View Wi-Fi & telecom installations gallery" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const photo = dialog.locator("figure > img");
  await expect(photo).toHaveAttribute("src", /outdoor-connectivity.webp$/);
  await dialog.getByRole("button", { name: "Previous installation photo" }).click();
  await expect(photo).toHaveAttribute("src", /network-device.webp$/);
  await page.keyboard.press("ArrowRight");
  await expect(photo).toHaveAttribute("src", /outdoor-connectivity.webp$/);
  await dialog.getByRole("button", { name: /^View photo 2:/ }).click();
  await expect(photo).toHaveAttribute("src", /network-cabinet.webp$/);
  await expect(dialog.getByRole("link", { name: "Discuss a similar installation" })).toHaveAttribute("href", /^https:\/\/wa.me\/254107240805\?text=/);
  await expect(photo).toHaveJSProperty("complete", true);
  await dialog.evaluate((element) => { element.scrollTop = 0; });
  await dialog.screenshot({ path: testInfo.outputPath("installation-viewer.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close installation gallery" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("every published photograph loads from deployment assets", async ({ page }) => {
  await page.goto("./");
  for (const installation of installations) {
    await page.getByRole("button", { name: `View ${installation.title} gallery` }).click();
    const dialog = page.getByRole("dialog");
    for (const photo of installation.photos) {
      const image = dialog.locator("figure > img");
      await expect(image).toHaveAttribute("src", `/My-Portfolio/installations/${installation.id}/${photo.file}.webp`);
      await expect(image).toHaveAttribute("alt", photo.caption);
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0 && Math.max(element.naturalWidth, element.naturalHeight) <= 1600)).toBe(true);
      await dialog.getByRole("button", { name: "Next installation photo" }).click();
    }
    await dialog.getByRole("button", { name: "Close installation gallery" }).click();
  }
  expect(installations.flatMap((item) => item.photos).some((photo) => photo.source === "A_I1.jpg")).toBe(false);
});
