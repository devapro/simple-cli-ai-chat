#!/usr/bin/env node

// Load environment variables from .env file
require('dotenv').config();

const readline = require('readline');
const http = require('http');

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
const OLLAMA_HOST = process.env.OLLAMA_HOST || '192.168.100.183';
const OLLAMA_PORT = process.env.OLLAMA_PORT || '11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'tinyllama';
const USE_STREAMING = process.env.OLLAMA_STREAM !== 'false';

// Fun ASCII art banner
function showBanner() {
  console.clear();
  console.log(colors.cyan + colors.bright);
  console.log(`
    ╔═══════════════════════════════════════════════╗
    ║   🤖  OLLAMA CHAT-O-MATIC 3000  🤖          ║
    ║                                               ║
    ║   Where AI meets terrible dad jokes!         ║
    ╚═══════════════════════════════════════════════╝
  `);
  console.log(colors.reset);
  console.log(colors.yellow + `   Connected to: ${OLLAMA_HOST}:${OLLAMA_PORT}` + colors.reset);
  console.log(colors.yellow + `   Model: ${DEFAULT_MODEL}` + colors.reset);
  console.log(colors.yellow + `   Streaming: ${USE_STREAMING ? '✓ Enabled' : '✗ Disabled'}` + colors.reset);
  console.log(colors.dim + '\n   Type your message and press Enter to chat!' + colors.reset);
  console.log(colors.dim + '   Commands: /exit, /quit, /clear, /help\n' + colors.reset);
}

// Show help
function showHelp() {
  console.log(colors.cyan + '\n   Available commands:' + colors.reset);
  console.log(colors.green + '   /exit, /quit' + colors.reset + ' - Exit the chat');
  console.log(colors.green + '   /clear' + colors.reset + '       - Clear the screen');
  console.log(colors.green + '   /help' + colors.reset + '        - Show this help message\n');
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
      console.log(colors.magenta + '\n   👋 Goodbye! May your code be bug-free!\n' + colors.reset);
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

    try {
      const response = await chatWithOllama(input, (token) => {
        // Only use streaming callback if streaming is enabled
        if (USE_STREAMING) {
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

      // If not streaming, display full response at once
      if (!USE_STREAMING) {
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
        console.log(colors.yellow + '\n   💡 Tip: Make sure Ollama server is running!' + colors.reset);
        console.log(colors.yellow + `   💡 Host: ${OLLAMA_HOST}:${OLLAMA_PORT}` + colors.reset);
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
