const fs = require("node:fs");
const { registerHooks } = require("node:module");
const path = require("node:path");
const { fileURLToPath } = require("node:url");
const ts = require("typescript");

const src = path.resolve(__dirname, "../src");

registerHooks({
	resolve(specifier, context, nextResolve) {
		// Match the app's @/ alias and extensionless TypeScript imports.
		if (specifier.startsWith("@/")) {
			specifier = path.join(src, specifier.slice(2));
		}
		if (context.parentURL && /\.tsx?$/.test(context.parentURL) &&
			(specifier.startsWith(".") || path.isAbsolute(specifier))) {
			const parent = fileURLToPath(context.parentURL);
			const { resolvedModule } = ts.resolveModuleName(specifier, parent, {}, ts.sys);
			if (resolvedModule && !resolvedModule.resolvedFileName.endsWith(".d.ts")) {
				return nextResolve(resolvedModule.resolvedFileName, context);
			}
		}
		return nextResolve(specifier, context);
	},
	load(url, context, nextLoad) {
		if (url.endsWith(".css")) {
			return { format: "commonjs", source: "", shortCircuit: true };
		}
		if (!/\.tsx?$/.test(url)) return nextLoad(url, context);

		const fileName = fileURLToPath(url);
		const { outputText } = ts.transpileModule(fs.readFileSync(fileName, "utf8"), {
			fileName,
			compilerOptions: {
				jsx: ts.JsxEmit.ReactJSX,
				esModuleInterop: true,
				module: ts.ModuleKind.CommonJS,
				target: ts.ScriptTarget.ES2022,
			},
		});
		return { format: "commonjs", source: outputText, shortCircuit: true };
	},
});
