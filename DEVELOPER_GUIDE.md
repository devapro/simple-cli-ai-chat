# Developer Guide - Analytics Agent

This guide is for developers who want to understand, modify, or extend the Analytics Agent.

## Architecture Overview

The Analytics Agent follows a modular architecture with three main components:

```
┌─────────────────────────────────────────────┐
│           CLI Interface (index.js)          │
│  - User input/output                        │
│  - Command processing                       │
│  - Ollama API integration                   │
└─────────────┬───────────────────────────────┘
              │
              ├──────────────────┬─────────────┐
              │                  │             │
    ┌─────────▼────────┐  ┌─────▼──────┐  ┌──▼──────┐
    │   CSV Parser     │  │ Analytics  │  │ Ollama  │
    │ (csvParser.js)   │  │  Engine    │  │   API   │
    │                  │  │(analytics  │  │         │
    │ - File reading   │  │Engine.js)  │  │ - LLM   │
    │ - Parsing        │  │            │  │ - NLP   │
    │ - Validation     │  │ - Stats    │  │         │
    └──────────────────┘  │ - Analysis │  └─────────┘
                          │ - Patterns │
                          └────────────┘
```

## Module Deep Dive

### csvParser.js

Handles all CSV file operations.

#### Key Methods

**`detectDelimiter(sample)`**
- Analyzes a sample of CSV text to determine the delimiter
- Returns the most likely delimiter character
- Supports: comma, semicolon, tab, pipe

**`parseLine(line, delimiter)`**
- Parses a single CSV line
- Handles quoted values with embedded delimiters
- Properly escapes double quotes

**`parseFile(filePath, options)`**
- Main parsing method
- Options:
  - `encoding`: File encoding (default: 'utf8')
  - `delimiter`: Force specific delimiter (auto-detected if not set)
  - `hasHeader`: Whether first row is header (default: true)
- Returns object with:
  - `headers`: Array of column names
  - `rows`: Array of row objects
  - `metadata`: File information

**`parseDirectory(dirPath)`**
- Parses all CSV files in a directory
- Returns object with filename keys and parsed data values

**`validate(parsedData)`**
- Validates parsed CSV data
- Returns:
  - `valid`: Boolean
  - `errors`: Array of critical issues
  - `warnings`: Array of non-critical issues

#### Extending CSV Parser

Example: Add support for custom delimiters

```javascript
// In csvParser.js
constructor() {
  this.supportedDelimiters = [',', ';', '\t', '|', '~']; // Add '~'
}
```

Example: Add encoding detection

```javascript
detectEncoding(filePath) {
  // Read file bytes
  const buffer = fs.readFileSync(filePath);

  // Check BOM for UTF-16/UTF-8
  if (buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
    return 'utf8';
  }
  // Add more encoding detection logic

  return 'utf8'; // Default
}
```

### analyticsEngine.js

Performs statistical analysis and pattern detection.

#### Core Data Structure

```javascript
{
  data: {
    'filename.csv': {
      headers: ['col1', 'col2'],
      rows: [{col1: 'val1', col2: 'val2'}],
      metadata: {...}
    }
  },
  context: [] // Conversation history (not implemented yet)
}
```

#### Key Methods

**`loadData(name, parsedData)`**
- Loads a parsed CSV dataset
- Stores it for analysis

**`inferDataTypes(dataset)`**
- Analyzes columns to determine data types
- Returns object mapping column names to types
- Types: 'numeric', 'date', 'string'

**`calculateStats(dataset, column)`**
- Calculates comprehensive statistics for numeric columns
- Returns: count, sum, mean, median, mode, min, max, stdDev, variance, percentiles

**`frequencyAnalysis(dataset, column, limit)`**
- Counts occurrences of each value
- Returns top N values with counts and percentages

**`groupBy(dataset, groupColumn, aggColumn, aggFunction)`**
- Groups data by a column
- Aggregates using: count, sum, avg, min, max
- Returns sorted results

**`findOutliers(dataset, column)`**
- Uses IQR (Interquartile Range) method
- Returns array of outlier rows

**`correlation(dataset, col1, col2)`**
- Calculates Pearson correlation coefficient
- Returns value between -1 and 1

**`detectTrend(dataset, dateColumn, valueColumn)`**
- Performs linear regression on time-series data
- Returns slope, intercept, and trend direction

**`funnelAnalysis(dataset, stepColumn, userIdColumn)`**
- Analyzes conversion funnel
- Returns array of steps with conversion rates and drop-off percentages

#### Adding New Analytics Functions

Example: Add median absolute deviation (MAD)

```javascript
calculateMAD(dataset, column) {
  const values = dataset.rows
    .map(row => row[column])
    .filter(val => val !== null && val !== '' && !isNaN(val))
    .map(val => parseFloat(val));

  if (values.length === 0) return null;

  // Calculate median
  const sorted = values.slice().sort((a, b) => a - b);
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];

  // Calculate deviations from median
  const deviations = values.map(val => Math.abs(val - median));
  deviations.sort((a, b) => a - b);

  // MAD is median of deviations
  const mad = deviations.length % 2 === 0
    ? (deviations[deviations.length / 2 - 1] + deviations[deviations.length / 2]) / 2
    : deviations[Math.floor(deviations.length / 2)];

  return mad;
}
```

Example: Add mode calculation for categorical data

```javascript
findMode(dataset, column) {
  const frequency = {};

  dataset.rows.forEach(row => {
    const value = row[column];
    if (value !== null && value !== '') {
      frequency[value] = (frequency[value] || 0) + 1;
    }
  });

  const maxCount = Math.max(...Object.values(frequency));
  const modes = Object.keys(frequency).filter(
    key => frequency[key] === maxCount
  );

  return {
    modes,
    frequency: maxCount,
    isMultimodal: modes.length > 1
  };
}
```

### index.js

Main application file handling CLI and Ollama integration.

#### Key Components

**`enhancePromptWithContext(userQuery)`**
- Adds dataset context to user queries
- Builds system prompt with dataset information
- Guides LLM to provide analytics-focused responses

**`chatWithOllama(prompt, onToken)`**
- Handles HTTP communication with Ollama
- Supports streaming and non-streaming modes
- Returns complete response with metadata

**Command Handlers**
- `/load`: Loads CSV files from data folder
- `/datasets`: Lists loaded datasets
- `/info <name>`: Shows dataset details
- `/clear`: Clears screen
- `/help`: Shows help
- `/exit`, `/quit`: Exits application

#### Extending Commands

Example: Add `/export` command to save analysis results

```javascript
// In the command handling section
if (input.startsWith('/export')) {
  const args = input.split(' ');
  const fileName = args[1] || 'export.json';

  try {
    const data = {
      datasets: analyticsEngine.getDatasets(),
      timestamp: new Date().toISOString()
    };

    fs.writeFileSync(
      path.join(__dirname, fileName),
      JSON.stringify(data, null, 2)
    );

    console.log(colors.green + `\n   ✓ Exported to ${fileName}\n` + colors.reset);
  } catch (error) {
    console.log(colors.red + `\n   ✗ Export failed: ${error.message}\n` + colors.reset);
  }

  rl.prompt();
  return;
}
```

## Environment Configuration

### .env Variables

```env
# Ollama server settings
OLLAMA_HOST=192.168.100.183    # LLM server hostname/IP
OLLAMA_PORT=11434              # LLM server port
OLLAMA_MODEL=tinyllama         # Model to use

# Data settings
DATA_FOLDER=./data             # CSV files location
```

### Adding New Configuration

1. Add to `.env` file
2. Add to `.env.example` with default value
3. Load in `index.js`:

```javascript
const NEW_SETTING = process.env.NEW_SETTING || 'default_value';
```

## Testing

### Running Tests

```bash
npm test
```

### Adding New Tests

Edit `test.js`:

```javascript
test('Your test description', () => {
  // Your test code
  assert(condition, 'Error message if fails');
});
```

### Test Structure

```javascript
function test(name, fn) {
  // Runs test function
  // Catches errors
  // Reports pass/fail
}

function assert(condition, message) {
  // Throws error if condition is false
}
```

## Performance Optimization

### Large File Handling

For files > 100MB, consider:

1. **Streaming parser**: Read and process line by line

```javascript
const readline = require('readline');

async function parseFileStream(filePath) {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const rows = [];
  let headers = null;

  for await (const line of rl) {
    if (!headers) {
      headers = this.parseLine(line, delimiter);
    } else {
      const values = this.parseLine(line, delimiter);
      const row = {};
      headers.forEach((header, i) => {
        row[header] = values[i] || null;
      });
      rows.push(row);
    }
  }

  return { headers, rows };
}
```

2. **Sampling**: Analyze subset of data for large datasets

```javascript
function sampleData(dataset, sampleSize = 1000) {
  if (dataset.rows.length <= sampleSize) {
    return dataset;
  }

  const step = Math.floor(dataset.rows.length / sampleSize);
  const sampledRows = [];

  for (let i = 0; i < dataset.rows.length; i += step) {
    sampledRows.push(dataset.rows[i]);
  }

  return {
    ...dataset,
    rows: sampledRows,
    metadata: {
      ...dataset.metadata,
      sampled: true,
      originalRows: dataset.rows.length,
      sampleSize: sampledRows.length
    }
  };
}
```

### Caching Results

```javascript
class AnalyticsEngine {
  constructor() {
    this.data = {};
    this.cache = {};
  }

  getCachedOrCompute(key, computeFn) {
    if (this.cache[key]) {
      return this.cache[key];
    }

    const result = computeFn();
    this.cache[key] = result;
    return result;
  }

  frequencyAnalysis(dataset, column, limit = 10) {
    const cacheKey = `freq_${dataset.metadata.fileName}_${column}_${limit}`;

    return this.getCachedOrCompute(cacheKey, () => {
      // Original frequency analysis code
      // ...
    });
  }
}
```

## Error Handling

### Best Practices

1. **Validate inputs**
```javascript
if (!dataset || !dataset.rows) {
  throw new Error('Invalid dataset');
}
```

2. **Graceful degradation**
```javascript
try {
  const stats = calculateStats(dataset, column);
  return stats;
} catch (error) {
  console.warn(`Stats calculation failed: ${error.message}`);
  return null;
}
```

3. **User-friendly messages**
```javascript
catch (error) {
  console.log(colors.red +
    `\n   ❌ Failed to load ${file}` +
    colors.reset
  );
  console.log(colors.dim +
    `   Reason: ${error.message}` +
    colors.reset
  );
}
```

## Debugging

### Enable verbose logging

```javascript
const DEBUG = process.env.DEBUG === 'true';

function debug(message, data) {
  if (DEBUG) {
    console.log(colors.dim + `[DEBUG] ${message}` + colors.reset);
    if (data) {
      console.log(colors.dim + JSON.stringify(data, null, 2) + colors.reset);
    }
  }
}

// Usage
debug('Parsing file', { filePath, delimiter });
```

### Inspect Ollama requests

```javascript
if (DEBUG) {
  console.log('Sending to Ollama:', {
    model: DEFAULT_MODEL,
    promptLength: prompt.length,
    stream: USE_STREAMING
  });
}
```

## Contributing

### Code Style

- Use 2 spaces for indentation
- Meaningful variable names
- JSDoc comments for public methods
- Consistent error handling

### Pull Request Process

1. Create feature branch
2. Add tests for new functionality
3. Update documentation
4. Ensure all tests pass
5. Submit PR with clear description

### Adding Dependencies

Minimize external dependencies. Prefer built-in Node.js modules:
- `fs` for file operations
- `path` for path handling
- `http` for API calls
- `readline` for CLI input

## Future Enhancements

### Ideas for Extension

1. **Export capabilities**: Save analysis to JSON/CSV
2. **Visualization**: Generate ASCII charts
3. **Scheduled analysis**: Cron-like periodic analysis
4. **Data transformation**: Filter, transform, merge datasets
5. **Custom aggregations**: User-defined functions
6. **Machine learning**: Predict trends, classify data
7. **Multi-language support**: Add more languages
8. **Web interface**: REST API + web UI

### API Integration Examples

**Add REST API endpoint**

```javascript
const http = require('http');

function startApiServer(port = 3000) {
  const server = http.createServer((req, res) => {
    if (req.url === '/api/datasets' && req.method === 'GET') {
      const datasets = analyticsEngine.getDatasets();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(datasets));
    }
    // Add more endpoints
  });

  server.listen(port, () => {
    console.log(`API server running on port ${port}`);
  });
}
```

## Resources

- [Node.js Documentation](https://nodejs.org/docs)
- [Ollama API Reference](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [CSV Format Specification](https://tools.ietf.org/html/rfc4180)

## Support

For issues or questions:
1. Check existing documentation
2. Review test cases for examples
3. Open an issue on GitHub

## License

ISC - See LICENSE file for details
