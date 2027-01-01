const { test } = require("node:test");
const assert = require("node:assert/strict");
const { act, createElement } = require("react");
const { hydrateSite, unmount } = require("./dom.cjs");
const Layout = require("../src/app/layout.tsx").default;
const { SiteHeader } = require("../src/components/SiteChrome.tsx");

const key = "chibi-world-theme";
const listeners = new Set();
let dark;
window.matchMedia = media => ({
  media,
  get matches() { return dark && media === "(prefers-color-scheme: dark)"; },
  addListener: listener => listeners.add(listener),
  removeListener: listener => listeners.delete(listener),
});

function renderSite() {
  return hydrateSite(createElement(Layout, null, createElement(SiteHeader, { section: "home" })));
}
function theme() {
  return document.documentElement.dataset.theme;
}
async function toggle() {
  const button = document.querySelector("nav button");
  assert.ok(button, "The main navigation should contain the theme switcher");
  await act(() => button.click());
}

test("the navigation toggle switches from light to dark and back", async () => {
  dark = false;
  await renderSite();
  assert.equal(theme(), "light");
  await toggle();
  assert.equal(theme(), "dark");
  await toggle();
  assert.equal(theme(), "light");
});

test("system mode detects the OS theme and responds to live changes", async () => {
  dark = true;
  localStorage.setItem(key, "system");
  await renderSite();
  assert.equal(theme(), "dark");
  dark = false;
  await act(() => {
    for (const listener of listeners) listener(window.matchMedia("(prefers-color-scheme: dark)"));
  });
  assert.equal(theme(), "light");
  assert.equal(localStorage.getItem(key), "system");
});

for (const preference of ["light", "dark"]) {
  test(`manual ${preference} preference survives remount with the opposite system theme`, async () => {
    dark = preference === "light";
    await renderSite();
    await toggle();
    assert.equal(localStorage.getItem(key), preference);
    await unmount();
    document.documentElement.removeAttribute("data-theme");
    await renderSite();
    assert.equal(theme(), preference);
  });
}
