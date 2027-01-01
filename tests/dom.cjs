const { JSDOM } = require("jsdom");
const { after, afterEach } = require("node:test");
const { act, createElement } = require("react");

require("./register.cjs");

const dom = new JSDOM("<!doctype html>", { url: "http://localhost/" });
const { window } = dom;
Object.assign(globalThis, {
	window,
	document: window.document,
	self: window,
	localStorage: window.localStorage,
	sessionStorage: window.sessionStorage,
	IS_REACT_ACT_ENVIRONMENT: true,
});

const { renderToString } = require("react-dom/server");
const { createRoot, hydrateRoot } = require("react-dom/client");
let root;
async function hydrateSite(element) {
	const parsed = new window.DOMParser().parseFromString(renderToString(element), "text/html");
	document.replaceChild(document.importNode(parsed.documentElement, true), document.documentElement);
	await act(() => {
		root = hydrateRoot(document, element);
	});
}
async function mount(element) {
	root = createRoot(document);
	const page = createElement("html", null, createElement("body", null, element));
	await act(() => root.render(page));
}
async function unmount() {
	if (root) await act(() => root.unmount());
	root = undefined;
}
afterEach(async () => {
	await unmount();
	localStorage.clear();
	sessionStorage.clear();
});

after(() => window.close());

module.exports = { mount, hydrateSite, unmount };
