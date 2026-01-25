#!/usr/bin/env node

/**
 * Test script for Analytics Agent
 * Tests CSV parsing and analytics engine functionality
 */

const CSVParser = require('./csvParser');
const AnalyticsEngine = require('./analyticsEngine');
const path = require('path');
const fs = require('fs');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function test(name, fn) {
  testsRun++;
  process.stdout.write(`Testing: ${name}... `);
  try {
    fn();
    testsPassed++;
    console.log(colors.green + '✓ PASSED' + colors.reset);
  } catch (error) {
    testsFailed++;
    console.log(colors.red + '✗ FAILED' + colors.reset);
    console.log(colors.red + '  Error: ' + error.message + colors.reset);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

console.log(colors.cyan + '\n=== Analytics Agent Test Suite ===\n' + colors.reset);

// Test 1: CSV Parser initialization
test('CSV Parser initializes', () => {
  const parser = new CSVParser();
  assert(parser !== null, 'Parser should be initialized');
  assert(parser.supportedDelimiters.length > 0, 'Should have supported delimiters');
});

// Test 2: Delimiter detection
test('Delimiter detection works', () => {
  const parser = new CSVParser();
  const csvSample = 'name,age,city\nJohn,25,NYC\nJane,30,LA';
  const delimiter = parser.detectDelimiter(csvSample);
  assert(delimiter === ',', 'Should detect comma delimiter');
});

// Test 3: CSV line parsing
test('CSV line parsing handles quoted values', () => {
  const parser = new CSVParser();
  const line = 'John,"Doe, Jr.",25';
  const parsed = parser.parseLine(line, ',');
  assert(parsed.length === 3, 'Should parse 3 values');
  assert(parsed[1] === 'Doe, Jr.', 'Should handle quoted comma');
});

// Test 4: Sample file parsing
test('Parse sample error file', () => {
  const parser = new CSVParser();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  if (!fs.existsSync(filePath)) {
    throw new Error('Sample file not found');
  }

  const result = parser.parseFile(filePath);
  assert(result.rows.length > 0, 'Should have rows');
  assert(result.headers.length > 0, 'Should have headers');
  assert(result.headers.includes('error_type'), 'Should have error_type column');
});

// Test 5: Sample funnel file parsing
test('Parse sample funnel file', () => {
  const parser = new CSVParser();
  const filePath = path.join(__dirname, 'data', 'sample_funnel.csv');

  if (!fs.existsSync(filePath)) {
    throw new Error('Sample file not found');
  }

  const result = parser.parseFile(filePath);
  assert(result.rows.length > 0, 'Should have rows');
  assert(result.headers.includes('step'), 'Should have step column');
  assert(result.headers.includes('user_id'), 'Should have user_id column');
});

// Test 6: Analytics Engine initialization
test('Analytics Engine initializes', () => {
  const engine = new AnalyticsEngine();
  assert(engine !== null, 'Engine should be initialized');
  assert(engine.getDatasets().length === 0, 'Should start with no datasets');
});

// Test 7: Data loading
test('Load data into Analytics Engine', () => {
  const parser = new CSVParser();
  const engine = new AnalyticsEngine();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  const parsed = parser.parseFile(filePath);
  engine.loadData('test_errors', parsed);

  const datasets = engine.getDatasets();
  assert(datasets.length === 1, 'Should have 1 dataset');
  assert(datasets[0] === 'test_errors', 'Dataset name should match');
});

// Test 8: Frequency analysis
test('Frequency analysis works', () => {
  const parser = new CSVParser();
  const engine = new AnalyticsEngine();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  const parsed = parser.parseFile(filePath);
  engine.loadData('errors', parsed);

  const freq = engine.frequencyAnalysis(parsed, 'error_type');
  assert(freq.topValues.length > 0, 'Should have frequency results');
  assert(freq.total > 0, 'Should have total count');
  assert(freq.uniqueValues > 0, 'Should have unique values');
});

// Test 9: Statistical analysis
test('Statistical analysis calculates correctly', () => {
  const parser = new CSVParser();
  const engine = new AnalyticsEngine();

  // Create a simple test dataset
  const testData = {
    headers: ['value'],
    rows: [
      { value: '10' },
      { value: '20' },
      { value: '30' },
      { value: '40' },
      { value: '50' }
    ]
  };

  const stats = engine.calculateStats(testData, 'value');
  assert(stats !== null, 'Should return stats');
  assert(stats.mean === 30, 'Mean should be 30');
  assert(stats.median === 30, 'Median should be 30');
  assert(stats.min === 10, 'Min should be 10');
  assert(stats.max === 50, 'Max should be 50');
});

// Test 10: Data type inference
test('Data type inference works', () => {
  const engine = new AnalyticsEngine();
  const parser = new CSVParser();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  const parsed = parser.parseFile(filePath);
  const types = engine.inferDataTypes(parsed);

  assert(types !== null, 'Should infer types');
  assert(typeof types === 'object', 'Should return object');
});

// Test 11: Group by functionality
test('Group by aggregation works', () => {
  const parser = new CSVParser();
  const engine = new AnalyticsEngine();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  const parsed = parser.parseFile(filePath);
  const grouped = engine.groupBy(parsed, 'error_type', 'user_id', 'count');

  assert(grouped.length > 0, 'Should have grouped results');
  assert(grouped[0].error_type !== undefined, 'Should have group key');
  assert(grouped[0].count !== undefined, 'Should have count');
});

// Test 12: CSV validation
test('CSV validation detects issues', () => {
  const parser = new CSVParser();
  const filePath = path.join(__dirname, 'data', 'sample_errors.csv');

  const parsed = parser.parseFile(filePath);
  const validation = parser.validate(parsed);

  assert(validation.valid !== undefined, 'Should have valid flag');
  assert(Array.isArray(validation.errors), 'Should have errors array');
  assert(Array.isArray(validation.warnings), 'Should have warnings array');
});

// Print summary
console.log(colors.cyan + '\n=== Test Summary ===' + colors.reset);
console.log(`Total tests: ${testsRun}`);
console.log(colors.green + `Passed: ${testsPassed}` + colors.reset);
if (testsFailed > 0) {
  console.log(colors.red + `Failed: ${testsFailed}` + colors.reset);
}
console.log('');

// Exit with appropriate code
process.exit(testsFailed > 0 ? 1 : 0);
