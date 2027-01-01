const { JSDOM } = require("jsdom");
const { after, afterEach } = require("node:test");
const { act } = require("react");

require("./register.cjs");
require.extensions[".css"] = () => {};

const dom = new JSDOM("<!doctype html>", { url: "http://localhost/" });
const { window } = dom;
Object.assign(globalThis, {
  window, document: window.document, self: window,
  localStorage: window.localStorage, sessionStorage: window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
});

const { renderToString } = require("react-dom/server");
const { createRoot, hydrateRoot } = require("react-dom/client");
let root;
async function hydrateSite(element) {
  document.open();
  document.write("<!doctype html>" + renderToString(element));
  document.close();
  await act(() => { root = hydrateRoot(document, element); });
}
async function mount(element) {
  root = createRoot(document.body);
  await act(() => root.render(element));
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
