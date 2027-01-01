require("./register.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
	readConfig,
	readLayers,
	configKey,
	characterUrl,
	defaultLayerConfig,
	layerConfig,
} = require("../src/lib/composer/character-config.ts");
const { parseChibiParams } = require("../src/lib/svg/sanitize.ts");
const { renderChibiSvg } = require("../src/lib/svg/index.ts");

test("Studio configurations round trip with every setting", () => {
	const config = parseChibiParams(
		new URLSearchParams({
			char: "mascot",
			theme: "light",
			speed: "fast",
			ledge: "shelf",
			vibe: "pastel",
			size: "lg",
			text: "tea & chill",
			hair: "aabbcc",
		}),
	);
	assert.deepEqual(readConfig(JSON.parse(JSON.stringify(config))), config);
	const params = new URL(characterUrl(config), "http://localhost").searchParams;
	assert.deepEqual(parseChibiParams(params), config);
	assert.equal(params.get("background"), "transparent");
	const svg = renderChibiSvg(config, true);
	assert.match(svg, /speech-bubble/);
	assert.match(svg, /ledge-layer/);
	assert.match(svg, /tail-wag/);
	assert.doesNotMatch(svg, /<rect x="0" y="0" width="240" height="240"/);
	assert.match(
		renderChibiSvg(config),
		/<rect x="0" y="0" width="240" height="240"/,
	);
});

test("different characters and same-character variants retain separate cache keys", () => {
	const coder = defaultLayerConfig("coder");
	const fast = { ...coder, speed: "fast", vibe: "warm", text: "hello" };
	const gamer = defaultLayerConfig("gamer");
	assert.equal(new Set([coder, fast, gamer].map(configKey)).size, 3);
	const layers = [coder, fast, gamer].map((config, i) => ({
		id: String(i),
		character: config.char,
		config,
		x: 0.5,
		offset: 0,
		size: 180,
	}));
	assert.deepEqual(readLayers(JSON.parse(JSON.stringify(layers)), 8), layers);
	assert.deepEqual(layerConfig({ character: "coder" }), coder);
	assert.equal(readLayers([{ ...layers[0], character: "gamer" }], 8), null);
	assert.equal(readConfig({ ...coder, speed: "invalid" }), null);
});
