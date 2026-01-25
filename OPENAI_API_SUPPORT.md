# OpenAI API Support

The Analytics Agent now supports both Ollama and OpenAI-compatible APIs, including LM Studio, Text Generation WebUI, vLLM, and other services that implement the OpenAI Chat Completions API format.

## Configuration

### Using LM Studio

1. Start LM Studio and load a model
2. Enable the local server (usually runs on `http://127.0.0.1:1234`)
3. Configure your `.env` file:

```env
# API Configuration
API_TYPE=openai

# OpenAI-compatible Server Configuration
OPENAI_HOST=127.0.0.1
OPENAI_PORT=1234
OPENAI_MODEL=your-model-name

# Data folder for CSV files
DATA_FOLDER=./data
```

4. Start the Analytics Agent:
```bash
npm start
```

### Using Ollama (default)

```env
# API Configuration
API_TYPE=ollama

# Ollama Server Configuration
OLLAMA_HOST=192.168.100.183
OLLAMA_PORT=11434
OLLAMA_MODEL=tinyllama

# Data folder for CSV files
DATA_FOLDER=./data
```

### Using OpenAI API (cloud)

```env
# API Configuration
API_TYPE=openai

# OpenAI Configuration
OPENAI_HOST=api.openai.com
OPENAI_PORT=443
OPENAI_MODEL=gpt-4
OPENAI_API_KEY=your-api-key-here

# Data folder for CSV files
DATA_FOLDER=./data
```

**Note**: For HTTPS endpoints, you'll need to modify the code to use `https` module instead of `http`.

## Supported Services

### ✅ Tested and Working

- **LM Studio** - Local model hosting with OpenAI-compatible API
- **Ollama** - Original implementation

### 🔄 Should Work (OpenAI-compatible)

- **Text Generation WebUI** - Set API_TYPE=openai and configure host/port
- **vLLM** - Fast inference server with OpenAI API
- **LocalAI** - Self-hosted OpenAI alternative
- **FastChat** - Chatbot platform with OpenAI API
- **Llama.cpp server** - With `--api` flag
- **OpenAI API** - Cloud API (requires HTTPS support)

## API Differences

### Ollama API
- Endpoint: `/api/generate`
- Supports streaming with line-delimited JSON
- Simple prompt format
- No API key required (typically)

### OpenAI API
- Endpoint: `/v1/chat/completions`
- Uses messages format with roles (system, user, assistant)
- Streaming currently disabled (can be added)
- May require API key (Bearer token)

## Features

### What Works with Both APIs

✅ Natural language queries
✅ CSV data analysis
✅ Statistical calculations
✅ Pattern detection
✅ Funnel analysis
✅ Context-aware prompting
✅ All analytics features

### API-Specific Features

**Ollama**:
- ✅ Response streaming (real-time token display)
- ✅ Detailed performance metrics

**OpenAI**:
- ✅ Token usage tracking (completion_tokens)
- ⏳ Streaming (disabled, can be enabled)

## Configuration Options

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `API_TYPE` | No | `ollama` | API format: `ollama` or `openai` |
| `OPENAI_HOST` | Yes (if openai) | `127.0.0.1` | Server hostname/IP |
| `OPENAI_PORT` | Yes (if openai) | `1234` | Server port |
| `OPENAI_MODEL` | Yes (if openai) | `gpt-3.5-turbo` | Model name |
| `OPENAI_API_KEY` | No | `` | API key (Bearer token) |
| `OLLAMA_HOST` | Yes (if ollama) | `192.168.100.183` | Server hostname/IP |
| `OLLAMA_PORT` | Yes (if ollama) | `11434` | Server port |
| `OLLAMA_MODEL` | Yes (if ollama) | `tinyllama` | Model name |

## Examples

### LM Studio with GPT-4 style model

```env
API_TYPE=openai
OPENAI_HOST=127.0.0.1
OPENAI_PORT=1234
OPENAI_MODEL=TheBloke/Mistral-7B-Instruct-v0.2-GGUF
DATA_FOLDER=./data
```

### Local Ollama server

```env
API_TYPE=ollama
OLLAMA_HOST=localhost
OLLAMA_PORT=11434
OLLAMA_MODEL=mistral
DATA_FOLDER=./data
```

### Remote vLLM server

```env
API_TYPE=openai
OPENAI_HOST=192.168.1.100
OPENAI_PORT=8000
OPENAI_MODEL=meta-llama/Llama-2-7b-chat-hf
DATA_FOLDER=./data
```

## Troubleshooting

### Connection Refused

Make sure your server is running:

**LM Studio**: Check that the local server is enabled in the UI
**Ollama**: Run `ollama serve`
**vLLM**: Verify the server is running on the correct port

### Model Not Found

The model name must match exactly what the server expects:

**LM Studio**: Use the model name as shown in the UI
**Ollama**: Use `ollama list` to see available models
**vLLM**: Use the exact Hugging Face model path

### Invalid Response Format

If you get parsing errors:
1. Verify the server implements OpenAI Chat Completions API
2. Check server logs for error messages
3. Try a simple test with curl:

```bash
curl http://127.0.0.1:1234/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "your-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

### API Key Issues

If the server requires authentication:
1. Set `OPENAI_API_KEY` in `.env`
2. The key will be sent as `Authorization: Bearer <key>`

For services that don't need a key, leave it blank.

## Performance Considerations

### Model Selection

For analytics tasks, consider:
- **Fast inference**: Use smaller models (7B parameters) for quick responses
- **Better reasoning**: Use larger models (13B+) for complex analysis
- **Context window**: Ensure model supports enough context for dataset metadata

### Recommended Models

**Fast & Efficient**:
- Mistral-7B-Instruct
- Llama-2-7B-Chat
- Phi-2

**Better Analysis**:
- Mixtral-8x7B-Instruct
- Llama-2-13B-Chat
- CodeLlama-13B-Instruct

**Best Quality** (slower):
- Llama-2-70B-Chat
- GPT-4 (via API)

## Adding HTTPS Support

For cloud APIs like OpenAI, you need HTTPS support. Update `index.js`:

```javascript
const http = require('http');
const https = require('https');

// In chatWithOpenAI function
const protocol = OPENAI_PORT === 443 ? https : http;
const req = protocol.request(options, (res) => {
  // ... rest of code
});
```

## Future Enhancements

Potential improvements:
- ✅ OpenAI API support (done)
- ⏳ Streaming for OpenAI API
- ⏳ HTTPS support for cloud APIs
- ⏳ Anthropic Claude API support
- ⏳ Google Gemini API support
- ⏳ Automatic API type detection
- ⏳ Response caching

## Developer Notes

### API Implementation

The implementation uses a unified interface:

```javascript
async function chatWithLLM(prompt, onToken) {
  if (API_TYPE === 'openai') {
    return chatWithOpenAI(prompt, onToken);
  } else {
    return chatWithOllama(prompt, onToken);
  }
}
```

Both functions return the same response format:
```javascript
{
  response: "The actual text response",
  model: "model-name",
  total_duration: 123456789,  // nanoseconds (Ollama only)
  eval_count: 150             // tokens generated
}
```

### Adding New API Types

To add support for another API format:

1. Add configuration variables
2. Create a new `chatWithXXX()` function
3. Update `chatWithLLM()` dispatcher
4. Ensure response format matches

Example for Anthropic Claude:

```javascript
async function chatWithAnthropic(prompt, onToken) {
  // Implement Anthropic Messages API
  // Return standardized response format
}

async function chatWithLLM(prompt, onToken) {
  if (API_TYPE === 'openai') {
    return chatWithOpenAI(prompt, onToken);
  } else if (API_TYPE === 'anthropic') {
    return chatWithAnthropic(prompt, onToken);
  } else {
    return chatWithOllama(prompt, onToken);
  }
}
```

## Testing

Test the OpenAI API support:

```bash
# Set API_TYPE to openai in .env
npm start

# Try loading data
> /load

# Ask a question
> What error occurs most frequently?
```

The response should come from your OpenAI-compatible server.

## Support

For issues with:
- **Analytics Agent**: Check this documentation
- **LM Studio**: See [LM Studio docs](https://lmstudio.ai/docs)
- **Ollama**: See [Ollama docs](https://ollama.ai/docs)
- **OpenAI API**: See [OpenAI API docs](https://platform.openai.com/docs)
