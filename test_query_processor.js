#!/usr/bin/env node

/**
 * Test Query Processor functionality
 */

const CSVParser = require('./csvParser');
const AnalyticsEngine = require('./analyticsEngine');
const QueryProcessor = require('./queryProcessor');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

console.log(colors.cyan + '\n=== Query Processor Test ===\n' + colors.reset);

// Initialize components
const parser = new CSVParser();
const engine = new AnalyticsEngine();
const processor = new QueryProcessor(engine);

// Load sample data
const errorFile = path.join(__dirname, 'data', 'sample_errors.csv');
const funnelFile = path.join(__dirname, 'data', 'sample_funnel.csv');

try {
  // Load datasets
  console.log(colors.yellow + 'Loading test data...' + colors.reset);
  const errors = parser.parseFile(errorFile);
  const funnel = parser.parseFile(funnelFile);

  engine.loadData('sample_errors.csv', errors);
  engine.loadData('sample_funnel.csv', funnel);

  console.log(colors.green + '✓ Loaded 2 datasets\n' + colors.reset);

  // Test queries
  const testQueries = [
    'What error occurs most frequently?',
    'Show me error distribution by severity',
    'Where do users drop off?',
    'Calculate funnel conversion rates',
    'Group errors by error_type',
    'Какая ошибка чаще всего встречается?', // Russian
  ];

  console.log(colors.cyan + 'Testing query detection:\n' + colors.reset);

  testQueries.forEach(query => {
    console.log(colors.yellow + `Query: "${query}"` + colors.reset);
    const result = processor.processQuery(query);

    if (result && result.handled) {
      console.log(colors.green + `✓ Handled by analytics (${result.type})` + colors.reset);
      console.log(processor.formatResults(result));
    } else {
      console.log(colors.yellow + '○ Forwarded to LLM' + colors.reset);
    }
    console.log('');
  });

  console.log(colors.cyan + '=== Test Complete ===\n' + colors.reset);

} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
