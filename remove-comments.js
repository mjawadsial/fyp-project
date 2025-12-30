const fs = require('fs');
const path = require('path');

function removeComments(content) {
  let result = '';
  let inMultiLineComment = false;
  let inString = false;
  let stringChar = '';
  let i = 0;

  while (i < content.length) {
    const char = content[i];
    const nextChar = content[i + 1] || '';

    if (!inString && !inMultiLineComment) {
      if (char === '"' || char === "'" || char === '`') {
        inString = true;
        stringChar = char;
        result += char;
        i++;
        continue;
      }

      if (char === '/' && nextChar === '/') {
        while (i < content.length && content[i] !== '\n') {
          i++;
        }
        if (i < content.length && content[i] === '\n') {
          result += '\n';
        }
        i++;
        continue;
      }

      if (char === '/' && nextChar === '*') {
        inMultiLineComment = true;
        i += 2;
        continue;
      }
    }

    if (inString) {
      if (char === '\\' && nextChar === stringChar) {
        result += char + nextChar;
        i += 2;
        continue;
      }
      if (char === stringChar) {
        inString = false;
        stringChar = '';
      }
      result += char;
      i++;
      continue;
    }

    if (inMultiLineComment) {
      if (char === '*' && nextChar === '/') {
        inMultiLineComment = false;
        i += 2;
        continue;
      }
      i++;
      continue;
    }

    result += char;
    i++;
  }

  return result.split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

const serviceFiles = [
  'backend/src/services/aiReportService.js',
  'backend/src/services/aiReportUsageService.js',
  'backend/src/services/priceScrapingService.js',
  'backend/src/services/visionService.js'
];

serviceFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const cleaned = removeComments(content);
    fs.writeFileSync(filePath, cleaned, 'utf8');
    console.log(`Processed: ${file}`);
  }
});

console.log('All service files processed!');

