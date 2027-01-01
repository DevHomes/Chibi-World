require("./register.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const {
	bannerDimensions,
	layoutComposition,
	spreadCharacters,
	validateImageFile,
	MAX_FILE_BYTES,
} = require("../src/lib/composer/layout.ts");
const { GifWriter } = require("../src/lib/composer/gif.ts");
const placement = { id: "a", character: "coder", x: 0.5, offset: 0, size: 240 };

test("banner dimensions preserve aspect ratio and bound uploads", () => {
	assert.deepEqual(bannerDimensions(2000, 800), { width: 1000, height: 400 });
	assert.deepEqual(bannerDimensions(300, 1200), { width: 150, height: 600 });
	assert.throws(() => bannerDimensions(0, 10));
	assert.throws(() => validateImageFile({ type: "image/svg+xml", size: 10 }));
	assert.throws(() =>
		validateImageFile({ type: "image/png", size: MAX_FILE_BYTES + 1 }),
	);
	assert.doesNotThrow(() =>
		validateImageFile({ type: "image/png", size: 100 }),
	);
});
test("sitting anchor follows the edge and keeps room for legs", () => {
	const layout = layoutComposition(900, 260, [
		placement,
		{ ...placement, id: "b", size: 120, offset: 10 },
	]);
	assert.equal(
		layout.characters[0].y + 168 * layout.characters[0].scale,
		layout.top + 260,
	);
	assert.equal(
		layout.characters[1].y + 168 * layout.characters[1].scale,
		layout.top + 270,
	);
	assert.ok(layout.bottom >= 48);
	assert.equal(layout.characters[0].left, 330);
	assert.ok(layoutComposition(200, 20, [placement]).top > 0);
});
test("spacing stays centered within the banner", () => {
	const items = spreadCharacters(
		Array.from({ length: 8 }, (_, i) => ({ ...placement, id: String(i) })),
		0.4,
	);
	assert.ok(items.every((item) => item.x >= 0 && item.x <= 1));
	assert.ok(Math.abs((items[0].x + items[7].x) / 2 - 0.5) < 1e-8);
});
test("GIF decodes with multiple timed frames and transparency", async () => {
	const writer = new GifWriter(32, 16);
	const a = new Uint8ClampedArray(32 * 16 * 4);
	const b = new Uint8ClampedArray(a.length);
	for (let i = 0; i < a.length; i += 4) {
		a[i] = 255;
		a[i + 3] = i % 12 ? 255 : 0;
		b[i + 1] = 255;
		b[i + 3] = 255;
	}
	writer.addFrame(a, 100);
	writer.addFrame(b, 200);
	const bytes = Buffer.from(await writer.finish().arrayBuffer());
	const meta = await sharp(bytes, { animated: true }).metadata();
	assert.equal(meta.pages, 2);
	assert.deepEqual(meta.delay, [100, 200]);
	assert.equal(meta.width, 32);
	assert.equal(meta.pageHeight, 16);
	const { data, info } = await sharp(bytes, { animated: true })
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	assert.equal(info.height, 32);
	assert.equal(data[3], 0);
	assert.equal(data[32 * 16 * 4 + 1], 255);
});
test("GIF LZW dictionary reset decodes varied pixels", async () => {
	const writer = new GifWriter(256, 128);
	const pixels = new Uint8ClampedArray(256 * 128 * 4);
	let seed = 123;
	for (let i = 0; i < pixels.length; i += 4) {
		seed = (seed * 1664525 + 1013904223) >>> 0;
		pixels[i] = seed >>> 24;
		pixels[i + 1] = (seed >>> 16) & 255;
		pixels[i + 2] = (seed >>> 8) & 255;
		pixels[i + 3] = 255;
	}
	writer.addFrame(pixels, 100);
	const decoded = await sharp(Buffer.from(await writer.finish().arrayBuffer()))
		.ensureAlpha()
		.raw()
		.toBuffer();
	for (let i = 0; i < pixels.length; i += 4) {
		for (let c = 0; c < 3; c++)
			assert.equal(decoded[i + c], Math.round(pixels[i + c] / 51) * 51);
		assert.equal(decoded[i + 3], 255);
	}
});
test("existing chibi renderer keeps transparent layers and character-specific animation", () => {
	const { renderChibiSvg } = require("../src/lib/svg/index.ts");
	const { parseChibiParams } = require("../src/lib/svg/sanitize.ts");
	for (const character of ["coder", "gamer", "cozy", "mascot"]) {
		const config = parseChibiParams(
			new URLSearchParams({
				char: character,
				theme: "transparent",
				ledge: "none",
			}),
		);
		const svg = renderChibiSvg(config);
		assert.match(svg, /@keyframes swing-left/);
		assert.match(svg, /class="left-leg"/);
		assert.match(svg, /data:image\/png;base64,/);
		if (character === "mascot") assert.match(svg, /@keyframes tail-wag/);
		if (character === "cozy") assert.match(svg, /@keyframes cozy-breathe/);
	}
	const still = renderChibiSvg(
		parseChibiParams(new URLSearchParams({ speed: "still" })),
	);
	assert.doesNotMatch(still, /@keyframes swing-left/);
});

test("upload validation accepts supported formats and rejects empty or oversized files", () => {
	for (const type of ["image/png", "image/jpeg", "image/webp"]) {
		assert.doesNotThrow(() =>
			validateImageFile({ type, size: MAX_FILE_BYTES }),
		);
		assert.throws(() => validateImageFile({ type, size: 0 }));
		assert.throws(() => validateImageFile({ type, size: MAX_FILE_BYTES + 1 }));
	}
	assert.throws(() => validateImageFile({ type: "", size: 100 }));
	assert.throws(() => validateImageFile({ type: "image/gif", size: 100 }));
});

test("sitting point reaches the banner top and stays in bounds", () => {
	const {
		sittingBounds,
		fitPlacement,
	} = require("../src/lib/composer/layout.ts");
	const bounds = sittingBounds(600);
	const fitted = fitPlacement(
		{ ...placement, size: 180, offset: bounds.min },
		900,
		600,
	);
	const layout = layoutComposition(900, 600, [fitted]);
	const sittingPoint =
		layout.characters[0].y + 168 * layout.characters[0].scale;
	assert.equal(sittingPoint, layout.top);
	assert.ok(layout.top > 0);
	assert.equal(
		fitPlacement({ ...placement, offset: -9999 }, 900, 600).offset,
		sittingBounds(600).min,
	);
});
