const { test } = require("node:test");
const assert = require("node:assert/strict");
const { act, createElement } = require("react");
const { mount } = require("./dom.cjs");
const { CharacterPreview } = require("../src/components/CharacterPreview.tsx");
const { BannerComposer } = require("../src/components/BannerComposer.tsx");
const render = require("../src/lib/composer/render.ts");

const find = (selector) => document.querySelector(selector);
const status = () => find(".operation-status")?.textContent;
const click = (element) =>
  act(async () => {
    element.click();
  });
const dispatch = (element, type) =>
  act(async () => {
    element.dispatchEvent(new window.Event(type, { bubbles: true }));
  });

test("character generation reports loading, failure and successful retry", async () => {
  await mount(
    createElement(CharacterPreview, {
      src: "/api/chibi?char=coder",
      alt: "Coder",
      width: 240,
      height: 240,
    }),
  );
  assert.match(status(), /Generating/);
  assert.equal(find("img").getAttribute("aria-busy"), "true");
  await dispatch(find("img"), "error");
  assert.match(find('[role="alert"]').textContent, /Could not load/);
  await click(find("button"));
  assert.match(status(), /Generating/);
  assert.equal(find("button"), null);
  await dispatch(find("img"), "load");
  assert.match(find('[role="status"]').textContent, /Character ready/);
  assert.equal(find("img").getAttribute("aria-busy"), "false");
});

async function mountComposer(t) {
  t.mock.method(render, "createSampleBanner", () => ({
    toDataURL: () => "sample.png",
  }));
  await mount(createElement(BannerComposer));
}

function upload(file) {
  const input = find('input[type="file"]');
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  return dispatch(input, "change");
}

test("banner upload rejects invalid files, blocks duplicates and recovers after a decode error", async (t) => {
  await mountComposer(t);
  const region = find('.composer-preview-panel [role="status"]');
  assert.ok(region);
  const input = find('input[type="file"]');
  const file = new File(["image"], "forest.png", { type: "image/png" });
  const decode = Promise.withResolvers();
  const load = t.mock.method(render, "loadImage", () => decode.promise);
  await upload(new File(["invalid"], "bad.txt", { type: "text/plain" }));
  assert.match(find('[role="alert"]').textContent, /PNG, JPEG/);
  assert.equal(load.mock.callCount(), 0);

  await upload(file);
  assert.equal(find('[role="alert"]'), null);
  assert.match(region.textContent, /Processing/);
  assert.equal(region.querySelector('[role="status"]'), null);
  assert.ok(input.disabled && find(".composer-primary").disabled);
  assert.ok(!find(".composer-library button").matches(":disabled"));
  await upload(file);
  assert.equal(load.mock.callCount(), 1);
  await act(async () => decode.reject(new Error("Could not decode image.")));
  assert.match(find('[role="alert"]').textContent, /decode/);
  assert.ok(region.isConnected);
  assert.equal(region.textContent, "");
  assert.equal(input.disabled, false);
  assert.equal(find(".composition-banner").getAttribute("src"), "sample.png");

  load.mock.mockImplementation(async () => ({
    naturalWidth: 900,
    naturalHeight: 260,
  }));
  t.mock.method(window.HTMLCanvasElement.prototype, "getContext", () => ({
    drawImage() {},
  }));
  t.mock.method(
    window.HTMLCanvasElement.prototype,
    "toDataURL",
    () => "forest.png",
  );
  await upload(file);
  assert.match(region.textContent, /Banner ready/);
  assert.equal(region.querySelector('[role="status"]'), null);
  assert.equal(find(".composition-banner").getAttribute("src"), "forest.png");
  assert.equal(find(".composer-primary").disabled, false);
});

test("GIF export announces progress, prevents repeated exports and supports retry", async (t) => {
  await mountComposer(t);
  t.mock.method(render, "loadImage", async () => ({}));
  const pending = Promise.withResolvers();
  const encode = t.mock.method(
    render,
    "exportComposition",
    (_, height, image, report) => {
      report(42);
      return pending.promise;
    },
  );
  const region = find('#banner-export [role="status"]');
  assert.ok(region);
  const input = find('input[type="file"]');
  const button = find(".composer-primary");
  await click(button);
  assert.match(button.textContent, /42%/);
  assert.match(region.textContent, /Rendering/);
  assert.equal(region.querySelector('[role="status"]'), null);
  assert.ok(button.matches(":disabled"));
  assert.equal(input.disabled, true);
  assert.ok(!find("nav button").matches(":disabled"));
  await click(button);
  assert.equal(encode.mock.callCount(), 1);
  await act(async () => pending.reject(new Error("Rendering failed.")));
  assert.match(find('[role="alert"]').textContent, /Try exporting again/);
  assert.ok(region.isConnected);
  assert.equal(region.textContent, "");
  assert.ok(!button.matches(":disabled"));
  assert.equal(input.disabled, false);
  assert.equal(find("a[download]"), null);

  encode.mock.mockImplementation(async () => new Blob(["GIF"]));
  await click(button);
  assert.equal(find('[role="alert"]'), null);
  assert.match(region.textContent, /GIF ready/);
  assert.equal(region.querySelector('[role="status"]'), null);
  assert.equal(input.disabled, false);
  assert.equal(find("a[download]").download, "chibi-banner.gif");
});

test("a missing sample banner leaves upload available and export disabled", async (t) => {
  t.mock.method(render, "createSampleBanner", () => {
    throw new Error("Canvas unavailable");
  });
  await mount(createElement(BannerComposer));
  assert.match(find('[role="alert"]').textContent, /Try uploading an image/);
  assert.equal(find('input[type="file"]').disabled, false);
  assert.ok(find(".composer-primary").disabled);
});
