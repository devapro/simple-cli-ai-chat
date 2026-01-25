#!/usr/bin/env node

// Load environment variables from .env file
require('dotenv').config();

const readline = require('readline');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Import analytics modules
const CSVParser = require('./csvParser');
const AnalyticsEngine = require('./analyticsEngine');
const QueryProcessor = require('./queryProcessor');

// ANSI color codes for fun output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',

  // Foreground colors
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',

  // Background colors
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
};

// Configuration
const API_TYPE = process.env.API_TYPE || 'ollama';
const OLLAMA_HOST = process.env.OLLAMA_HOST || '192.168.100.183';
const OLLAMA_PORT = process.env.OLLAMA_PORT || '11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'tinyllama';
const OPENAI_HOST = process.env.OPENAI_HOST || '127.0.0.1';
const OPENAI_PORT = process.env.OPENAI_PORT || '1234';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const USE_STREAMING = process.env.OLLAMA_STREAM !== 'false';
const DATA_FOLDER = process.env.DATA_FOLDER || './data';

// Determine which configuration to use
const API_HOST = API_TYPE === 'openai' ? OPENAI_HOST : OLLAMA_HOST;
const API_PORT = API_TYPE === 'openai' ? OPENAI_PORT : OLLAMA_PORT;
const DEFAULT_MODEL = API_TYPE === 'openai' ? OPENAI_MODEL : OLLAMA_MODEL;

// Initialize analytics components
const csvParser = new CSVParser();
const analyticsEngine = new AnalyticsEngine();
const queryProcessor = new QueryProcessor(analyticsEngine);

// Fun ASCII art banner
function showBanner() {
  console.clear();
  console.log(colors.cyan + colors.bright);
  console.log(`
    ╔═══════════════════════════════════════════════╗
    ║   📊  ANALYTICS AGENT  📊                    ║
    ║                                               ║
    ║   AI-Powered CSV Data Analysis                ║
    ╚═══════════════════════════════════════════════╝
  `);
  console.log(colors.reset);
  console.log(colors.yellow + `   API Type: ${API_TYPE.toUpperCase()}` + colors.reset);
  console.log(colors.yellow + `   Connected to: ${API_HOST}:${API_PORT}` + colors.reset);
  console.log(colors.yellow + `   Model: ${DEFAULT_MODEL}` + colors.reset);
  if (API_TYPE === 'ollama') {
    console.log(colors.yellow + `   Streaming: ${USE_STREAMING ? '✓ Enabled' : '✗ Disabled'}` + colors.reset);
  }
  console.log(colors.dim + '\n   Type your message and press Enter to chat!' + colors.reset);
  console.log(colors.dim + '   Commands: /exit, /quit, /clear, /help, /load, /datasets\n' + colors.reset);

  // Show data folder status
  const datasetsLoaded = analyticsEngine.getDatasets().length;
  if (datasetsLoaded > 0) {
    console.log(colors.green + `   📁 ${datasetsLoaded} dataset(s) loaded` + colors.reset);
  } else {
    console.log(colors.yellow + `   📁 No datasets loaded. Use /load to load CSV files` + colors.reset);
  }
}

// Show help
function showHelp() {
  console.log(colors.cyan + '\n   Available commands:' + colors.reset);
  console.log(colors.green + '   /exit, /quit' + colors.reset + ' - Exit the chat');
  console.log(colors.green + '   /clear' + colors.reset + '       - Clear the screen');
  console.log(colors.green + '   /help' + colors.reset + '        - Show this help message');
  console.log(colors.green + '   /load' + colors.reset + '        - Load CSV files from data folder');
  console.log(colors.green + '   /datasets' + colors.reset + '    - List loaded datasets');
  console.log(colors.green + '   /info <name>' + colors.reset + ' - Show dataset information\n');
  console.log(colors.cyan + '   Query Processing:' + colors.reset);
  console.log(colors.dim + '   The agent automatically detects query patterns and uses built-in' + colors.reset);
  console.log(colors.dim + '   analytics functions for instant results, or sends to LLM for' + colors.reset);
  console.log(colors.dim + '   complex analysis.\n' + colors.reset);
  console.log(colors.cyan + '   Example queries:' + colors.reset);
  console.log(colors.dim + '   - What error occurs most frequently? (instant analytics)' + colors.reset);
  console.log(colors.dim + '   - Where do users drop off? (instant funnel analysis)' + colors.reset);
  console.log(colors.dim + '   - Calculate statistics for response_time_ms (instant stats)' + colors.reset);
  console.log(colors.dim + '   - Show me patterns in the data (LLM analysis)\n' + colors.reset);
}

// Load CSV files from data folder
function loadDatasets() {
  try {
    if (!fs.existsSync(DATA_FOLDER)) {
      console.log(colors.yellow + `\n   ⚠️  Data folder not found: ${DATA_FOLDER}` + colors.reset);
      console.log(colors.dim + `   Creating folder...` + colors.reset);
      fs.mkdirSync(DATA_FOLDER, { recursive: true });
      console.log(colors.green + `   ✓ Created: ${DATA_FOLDER}` + colors.reset);
      console.log(colors.dim + `   Place your CSV files in this folder and run /load again\n` + colors.reset);
      return;
    }

    const files = fs.readdirSync(DATA_FOLDER);
    const csvFiles = files.filter(file => file.toLowerCase().endsWith('.csv'));

    if (csvFiles.length === 0) {
      console.log(colors.yellow + `\n   ⚠️  No CSV files found in ${DATA_FOLDER}` + colors.reset);
      console.log(colors.dim + `   Place your CSV files in this folder and run /load again\n` + colors.reset);
      return;
    }

    console.log(colors.cyan + `\n   📂 Loading ${csvFiles.length} CSV file(s)...\n` + colors.reset);

    let successCount = 0;
    let errorCount = 0;

    csvFiles.forEach(file => {
      try {
        const filePath = path.join(DATA_FOLDER, file);
        const parsed = csvParser.parseFile(filePath);
        const validation = csvParser.validate(parsed);

        analyticsEngine.loadData(file, parsed);

        console.log(colors.green + `   ✓ ${file}` + colors.reset);
        console.log(colors.dim + `     Rows: ${parsed.rows.length}, Columns: ${parsed.headers.length}` + colors.reset);

        if (validation.warnings.length > 0) {
          console.log(colors.yellow + `     ⚠️  ${validation.warnings.length} warning(s)` + colors.reset);
        }

        successCount++;
      } catch (error) {
        console.log(colors.red + `   ✗ ${file}: ${error.message}` + colors.reset);
        errorCount++;
      }
    });

    console.log(colors.cyan + `\n   Summary: ${successCount} loaded, ${errorCount} failed\n` + colors.reset);

  } catch (error) {
    console.log(colors.red + `   ❌ Error loading datasets: ${error.message}` + colors.reset);
  }
}

// List loaded datasets
function listDatasets() {
  const datasets = analyticsEngine.getDatasets();

  if (datasets.length === 0) {
    console.log(colors.yellow + '\n   No datasets loaded. Use /load to load CSV files.\n' + colors.reset);
    return;
  }

  console.log(colors.cyan + '\n   📊 Loaded datasets:\n' + colors.reset);

  datasets.forEach(name => {
    const info = analyticsEngine.getDatasetInfo(name);
    console.log(colors.green + `   • ${name}` + colors.reset);
    console.log(colors.dim + `     Rows: ${info.rows}, Columns: ${info.columns.length}` + colors.reset);
  });

  console.log('');
}

// Show dataset information
function showDatasetInfo(datasetName) {
  const info = analyticsEngine.getDatasetInfo(datasetName);

  if (!info) {
    console.log(colors.red + `\n   ❌ Dataset not found: ${datasetName}\n` + colors.reset);
    return;
  }

  console.log(colors.cyan + `\n   📊 Dataset: ${info.name}\n` + colors.reset);
  console.log(colors.white + `   Rows: ${info.rows}` + colors.reset);
  console.log(colors.white + `   Columns (${info.columns.length}): ${info.columns.join(', ')}` + colors.reset);

  const dataset = analyticsEngine.data[datasetName];
  const types = analyticsEngine.inferDataTypes(dataset);
  console.log(colors.white + `   Data types: ${JSON.stringify(types, null, 2)}` + colors.reset);

  // Show sample data (first 3 rows)
  console.log(colors.cyan + '\n   Sample data (first 3 rows):' + colors.reset);
  dataset.rows.slice(0, 3).forEach((row, i) => {
    console.log(colors.dim + `   Row ${i + 1}: ${JSON.stringify(row)}` + colors.reset);
  });

  console.log('');
}

// Random loading messages for fun
const loadingMessages = [
  'Consulting the crystal ball...',
  'Asking the magic 8-ball...',
  'Summoning digital spirits...',
  'Thinking really hard...',
  'Counting to potato...',
  'Reticulating splines...',
  'Herding cats...',
  'Teaching AI dad jokes...',
  'Calculating the meaning of life...',
  'Brewing digital coffee...',
];

function getRandomLoadingMessage() {
  return loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
}

// Enhanced prompt with analytics context
function enhancePromptWithContext(userQuery) {
  const datasets = analyticsEngine.getDatasets();

  if (datasets.length === 0) {
    return userQuery;
  }

  // Build context about loaded datasets
  let context = 'You are an AI analytics assistant analyzing CSV data. ';
  context += 'Available datasets:\n\n';

  datasets.forEach(name => {
    const info = analyticsEngine.getDatasetInfo(name);
    const dataset = analyticsEngine.data[name];
    const types = analyticsEngine.inferDataTypes(dataset);

    context += `Dataset: ${name}\n`;
    context += `- Rows: ${info.rows}\n`;
    context += `- Columns: ${info.columns.join(', ')}\n`;
    context += `- Data types: ${JSON.stringify(types)}\n\n`;
  });

  context += `When analyzing data:
1. Provide specific numbers and percentages
2. Identify patterns and trends
3. Cite data points from the datasets
4. Be concise but thorough
5. Support both English and Russian queries
6. Suggest visualizations when appropriate

User question: ${userQuery}`;

  return context;
}

// Function to call OpenAI-compatible API (LM Studio, etc.)
async function chatWithOpenAI(prompt, onToken) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      stream: false, // OpenAI streaming is more complex, disabled for now
      temperature: 0.7
    });

    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    };

    // Add API key if provided
    if (OPENAI_API_KEY) {
      headers['Authorization'] = `Bearer ${OPENAI_API_KEY}`;
    }

    const options = {
      hostname: OPENAI_HOST,
      port: OPENAI_PORT,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: headers
    };

    const req = http.request(options, (res) => {
      let buffer = '';

      res.on('data', (chunk) => {
        buffer += chunk.toString();
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(buffer);

          if (response.error) {
            reject(new Error(response.error.message || 'API error'));
            return;
          }

          if (!response.choices || !response.choices[0]) {
            reject(new Error('Invalid response format'));
            return;
          }

          const content = response.choices[0].message.content;

          // Format response to match Ollama structure
          resolve({
            response: content,
            model: response.model,
            total_duration: null,
            eval_count: response.usage?.completion_tokens || null
          });
        } catch (error) {
          reject(new Error('Failed to parse response: ' + error.message));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Function to call Ollama API with streaming support
async function chatWithOllama(prompt, onToken) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: DEFAULT_MODEL,
      prompt: prompt,
      stream: USE_STREAMING
    });

    const options = {
      hostname: OLLAMA_HOST,
      port: OLLAMA_PORT,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let buffer = '';
      let fullResponse = '';
      let lastChunk = null;

      res.on('data', (chunk) => {
        buffer += chunk.toString();

        if (USE_STREAMING) {
          const lines = buffer.split('\n');

          // Keep the last incomplete line in the buffer
          buffer = lines.pop() || '';

          // Process complete lines
          for (const line of lines) {
            if (line.trim()) {
              try {
                const data = JSON.parse(line);

                // Call the callback with each token
                if (data.response && onToken) {
                  onToken(data.response);
                }

                fullResponse += data.response || '';
                lastChunk = data;
              } catch (error) {
                // Skip malformed JSON lines
              }
            }
          }
        }
      });

      res.on('end', () => {
        if (USE_STREAMING) {
          // Process any remaining data in buffer
          if (buffer.trim()) {
            try {
              const data = JSON.parse(buffer);
              if (data.response && onToken) {
                onToken(data.response);
              }
              fullResponse += data.response || '';
              lastChunk = data;
            } catch (error) {
              // Ignore
            }
          }

          if (lastChunk) {
            resolve({
              ...lastChunk,
              response: fullResponse
            });
          } else {
            reject(new Error('No response received from server'));
          }
        } else {
          // Non-streaming mode: parse the complete response
          try {
            const response = JSON.parse(buffer);
            resolve(response);
          } catch (error) {
            reject(new Error('Failed to parse response: ' + error.message));
          }
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Unified chat function that dispatches to the correct API
async function chatWithLLM(prompt, onToken) {
  if (API_TYPE === 'openai') {
    return chatWithOpenAI(prompt, onToken);
  } else {
    return chatWithOllama(prompt, onToken);
  }
}

// Main chat loop
async function startChat() {
  showBanner();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: colors.bright + colors.blue + '\n 🧑 You > ' + colors.reset
  });

  rl.prompt();

  rl.on('line', async (line) => {
    const input = line.trim();

    // Handle commands
    if (input === '/exit' || input === '/quit') {
      console.log(colors.magenta + '\n   👋 Goodbye! Happy analyzing!\n' + colors.reset);
      rl.close();
      process.exit(0);
    }

    if (input === '/clear') {
      showBanner();
      rl.prompt();
      return;
    }

    if (input === '/help') {
      showHelp();
      rl.prompt();
      return;
    }

    if (input === '/load') {
      loadDatasets();
      rl.prompt();
      return;
    }

    if (input === '/datasets') {
      listDatasets();
      rl.prompt();
      return;
    }

    if (input.startsWith('/info')) {
      const datasetName = input.split(' ')[1];
      if (!datasetName) {
        console.log(colors.yellow + '\n   Usage: /info <dataset-name>\n' + colors.reset);
      } else {
        showDatasetInfo(datasetName);
      }
      rl.prompt();
      return;
    }

    // Skip empty input
    if (!input) {
      rl.prompt();
      return;
    }

    // Show loading message
    const loadingMsg = getRandomLoadingMessage();
    process.stdout.write(colors.dim + '   ' + loadingMsg + colors.reset);

    // Animate loading with dots
    let loadingInterval = setInterval(() => {
      process.stdout.write(colors.dim + '.' + colors.reset);
    }, 500);

    let isFirstToken = true;

    // First, try to process query with analytics functions
    const analyticsResult = queryProcessor.processQuery(input);

    if (analyticsResult) {
      // Query was handled by analytics engine - display results
      clearInterval(loadingInterval);
      readline.clearLine(process.stdout, 0);
      readline.cursorTo(process.stdout, 0);

      console.log(queryProcessor.formatResults(analyticsResult));
      rl.prompt();
      return;
    }

    // Query not handled by analytics, send to LLM
    const enhancedPrompt = enhancePromptWithContext(input);

    try {
      const response = await chatWithLLM(enhancedPrompt, (token) => {
        // Only use streaming callback if streaming is enabled (Ollama only)
        if (USE_STREAMING && API_TYPE === 'ollama') {
          // On first token, clear loading animation and show AI prefix
          if (isFirstToken) {
            clearInterval(loadingInterval);
            readline.clearLine(process.stdout, 0);
            readline.cursorTo(process.stdout, 0);
            process.stdout.write(colors.bright + colors.green + ' 🤖 AI > ' + colors.reset);
            isFirstToken = false;
          }

          // Stream the token to stdout
          process.stdout.write(token);
        }
      });

      // Clear loading animation if not cleared yet
      if (loadingInterval) {
        clearInterval(loadingInterval);
        readline.clearLine(process.stdout, 0);
        readline.cursorTo(process.stdout, 0);
      }

      // If not streaming or using OpenAI API, display full response at once
      if (!USE_STREAMING || API_TYPE === 'openai') {
        console.log(colors.bright + colors.green + ' 🤖 AI > ' + colors.reset + response.response);
      } else {
        // Add newline after streaming completes
        console.log('');
      }

      // Show some stats for fun
      if (response.total_duration) {
        const seconds = (response.total_duration / 1000000000).toFixed(2);
        const tokensInfo = response.eval_count ? `${response.eval_count} tokens` : 'some tokens';
        console.log(colors.dim + `   [Took ${seconds}s, that's ${tokensInfo} of pure wisdom]` + colors.reset);
      }

    } catch (error) {
      if (loadingInterval) {
        clearInterval(loadingInterval);
      }
      readline.clearLine(process.stdout, 0);
      readline.cursorTo(process.stdout, 0);

      console.log(colors.red + '\n   ❌ Oops! Something went wrong:' + colors.reset);
      console.log(colors.red + '   ' + error.message + colors.reset);

      if (error.code === 'ECONNREFUSED') {
        console.log(colors.yellow + `\n   💡 Tip: Make sure ${API_TYPE.toUpperCase()} server is running!` + colors.reset);
        console.log(colors.yellow + `   💡 Host: ${API_HOST}:${API_PORT}` + colors.reset);
      }
    }

    rl.prompt();
  });

  rl.on('close', () => {
    console.log(colors.magenta + '\n   👋 Chat ended. See you later, alligator!\n' + colors.reset);
    process.exit(0);
  });
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log(colors.magenta + '\n\n   👋 Caught ya! Exiting gracefully...\n' + colors.reset);
  process.exit(0);
});

// Start the chat
startChat().catch((error) => {
  console.error(colors.red + '   Fatal error: ' + error.message + colors.reset);
  process.exit(1);
});
