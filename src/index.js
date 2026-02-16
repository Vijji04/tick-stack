#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const ROOT_DIR = process.cwd();
const OUTPUT_FILE = path.join(ROOT_DIR, "TICK_STACK_REPORT.md");

const IGNORE_PATHS = new Set([
  "node_modules",
  ".git",
  "coverage",
  "build",
  "dist",
]);

const SUPPORTED_EXTENSIONS = new Set([".js", ".ts", ".jsx", ".tsx"]);

const scanFile = (fullPath) => {
  const todos = [];

  const content = fs.readFileSync(fullPath, "utf-8");
  const lines = content.split("\n");

  lines.forEach((line, index) => {
    if (
      line.includes("TODO") ||
      line.includes("REMEMBER") ||
      line.includes("FIXME")
    ) {
      todos.push({
        file: path.relative(ROOT_DIR, fullPath),
        lineNumber: index + 1,
        content: line.trim(),
      });
    }
  });

  return todos;
};

const scanDirectory = (directoryPath, allTodos) => {
  const entries = fs.readdirSync(directoryPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      if (!IGNORE_PATHS.has(entry.name)) {
        scanDirectory(fullPath, allTodos);
      }
    } else {
      const extension = path.extname(entry.name);
      if (SUPPORTED_EXTENSIONS.has(extension)) {
        const fileTodos = scanFile(fullPath);
        allTodos.push(...fileTodos);
      }
    }
  }
};

const generateReport = (todos) => {
  if (todos.length === 0) {
    return "# Tick Stack Report\n\nNo TODOs found \n";
  }

  let report = "# Tick Stack Report\n\n";

  const grouped = {};

  // Group by file
  todos.forEach((todo) => {
    if (!grouped[todo.file]) {
      grouped[todo.file] = [];
    }
    grouped[todo.file].push(todo);
  });

  for (const file in grouped) {
    report += `## 📂 ${file}\n\n`;
    grouped[file].forEach((todo) => {
      report += `- [ ] Line ${todo.lineNumber}: ${todo.content}\n`;
    });
    report += "\n";
  }

  return report;
};

const run = () => {
  console.log("🔍 Tick Stack scanning project...\n");

  const allTodos = [];

  scanDirectory(ROOT_DIR, allTodos);

  const report = generateReport(allTodos);

  fs.writeFileSync(OUTPUT_FILE, report);

  console.log(`✅ Report generated at: ${OUTPUT_FILE}`);
  console.log(`📌 Total items found: ${allTodos.length}`);
};

// Run only if executed via CLI
if (require.main === module) {
  run();
}
