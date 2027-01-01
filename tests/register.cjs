const fs = require("node:fs");
const ts = require("typescript");
require.extensions[".tsx"] = require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { fileName: filename, compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const load = module.require.bind(module);
  module.require = id => load(id.startsWith("@/") ? require("node:path").join(__dirname, "../src", id.slice(2)) : id);
  module._compile(output.outputText, filename);
};

