const fs = require("fs");
const path = require("path");

// Function to scan a specific file for TODO, FIXME, REMEMBER comments
function scanFile(filePath) {
  const todos = [];

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    console.error(`File does not exist: ${filePath}`);
    return todos; // Return empty array if file does not exist
  }

  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");

  lines.forEach((line, index) => {
    if (
      line.includes("TODO") ||
      line.includes("FIXME") ||
      line.includes("REMEMBER")
    ) {
      todos.push({
        file: filePath,
        lineNumber: index + 1,
        content: line.trim(),
      });
    }
  });

  console.log(`Scanning file: ${filePath}`);

  return todos;
}

// Function to generate the TODO report in Markdown format
function generateTodoReport(todos) {
  let report = "# TODO List\n\n";
  todos.forEach((todo) => {
    report += `- [ ] **${todo.file}** (line ${todo.lineNumber}): ${todo.content}\n`;
  });
  return report;
}

// Function to save the generated TODO report to a file
function saveTodoReport(todos, outputFile) {
  const report = generateTodoReport(todos);

  // Log the output file path
  console.log(`Todos file will be saved to: ${outputFile}`);

  // Write the report to the output file
  try {
    fs.writeFileSync(outputFile, report);
    console.log(`TODO report generated and saved to ${outputFile}`);
  } catch (error) {
    console.error(`Error writing file: ${error.message}`);
  }
}

// Function to scan a specific file (passed) and generate the report
function scanAndGenerateReport(filePath) {
  const todos = scanFile(filePath);
  const fileName = path.basename(filePath, path.extname(filePath)); // Get the base file name without extension
  const outputFilePath = path.join(
    path.dirname(filePath),
    `todo-${fileName}.md`
  ); // Generate output file in the same directory as current file

  saveTodoReport(todos, outputFilePath);
}
module.exports = {
  scanAndGenerateReport,
};
