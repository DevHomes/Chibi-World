const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
let errors = 0;
function visitDirectory(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) visitDirectory(file);
    else if (/\.tsx?$/.test(file)) {
      const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      function check(node) {
        let issue;
        if (node.kind === ts.SyntaxKind.DebuggerStatement) issue = "Remove debugger statement";
        if (node.kind === ts.SyntaxKind.AnyKeyword) issue = "Avoid explicit any";
        if (ts.isVariableDeclarationList(node) && !(node.flags & ts.NodeFlags.BlockScoped)) issue = "Use let or const";
        if (issue) {
          const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
          console.error(`${file}:${line + 1}:${character + 1} ${issue}`); errors++;
        }
        ts.forEachChild(node, check);
      }
      check(source);
    }
  }
}
visitDirectory("src");
if (errors) process.exitCode = 1;
else console.log("Source lint passed.");
