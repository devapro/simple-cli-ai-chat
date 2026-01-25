# Quick Start Guide for Different APIs

This guide shows you how to quickly configure the Analytics Agent for different LLM services.

## LM Studio (Easiest)

Perfect for running models locally without complex setup.

### Steps:

1. **Download and install LM Studio** from https://lmstudio.ai/

2. **Download a model** in LM Studio:
   - Click "Search" tab
   - Search for "Mistral" or "Llama"
   - Download a model (Mistral-7B-Instruct recommended)

3. **Start the local server**:
   - Click "Local Server" tab
   - Click "Start Server"
   - Note the port (usually 1234)

4. **Configure Analytics Agent** (`.env` file):
   ```env
   API_TYPE=openai
   OPENAI_HOST=127.0.0.1
   OPENAI_PORT=1234
   OPENAI_MODEL=mistral-7b-instruct
   DATA_FOLDER=./data
   ```

5. **Start Analytics Agent**:
   ```bash
   npm start
   ```

**✅ Done!** You should see "API Type: OPENAI" and "Connected to: 127.0.0.1:1234"

---

## Ollama (Fast & Lightweight)

Great for quick local inference.

### Steps:

1. **Install Ollama** from https://ollama.ai/

2. **Download a model**:
   ```bash
   ollama pull mistral
   ```

3. **Start Ollama server**:
   ```bash
   ollama serve
   ```

4. **Configure Analytics Agent** (`.env` file):
   ```env
   API_TYPE=ollama
   OLLAMA_HOST=127.0.0.1
   OLLAMA_PORT=11434
   OLLAMA_MODEL=mistral
   DATA_FOLDER=./data
   ```

5. **Start Analytics Agent**:
   ```bash
   npm start
   ```

**✅ Done!** You should see "API Type: OLLAMA" and streaming enabled.

---

## OpenAI Cloud API

Use GPT-4 or GPT-3.5 from OpenAI (requires API key and payment).

### Steps:

1. **Get an API key** from https://platform.openai.com/

2. **Configure Analytics Agent** (`.env` file):
   ```env
   API_TYPE=openai
   OPENAI_HOST=api.openai.com
   OPENAI_PORT=443
   OPENAI_MODEL=gpt-4
   OPENAI_API_KEY=sk-your-api-key-here
   DATA_FOLDER=./data
   ```

3. **⚠️ Note**: You'll need to add HTTPS support (see OPENAI_API_SUPPORT.md)

---

## Text Generation WebUI

Popular web interface for running local models.

### Steps:

1. **Install Text Generation WebUI** from https://github.com/oobabooga/text-generation-webui

2. **Load a model** in the WebUI

3. **Enable OpenAI API extension**:
   - Go to Session tab → Extensions
   - Enable "openai" extension
   - Note the port (usually 5000 or 5001)

4. **Configure Analytics Agent** (`.env` file):
   ```env
   API_TYPE=openai
   OPENAI_HOST=127.0.0.1
   OPENAI_PORT=5001
   OPENAI_MODEL=your-model-name
   DATA_FOLDER=./data
   ```

5. **Start Analytics Agent**:
   ```bash
   npm start
   ```

---

## vLLM Server

High-performance inference server for production use.

### Steps:

1. **Install vLLM**:
   ```bash
   pip install vllm
   ```

2. **Start vLLM server with OpenAI API**:
   ```bash
   python -m vllm.entrypoints.openai.api_server \
     --model meta-llama/Llama-2-7b-chat-hf \
     --port 8000
   ```

3. **Configure Analytics Agent** (`.env` file):
   ```env
   API_TYPE=openai
   OPENAI_HOST=127.0.0.1
   OPENAI_PORT=8000
   OPENAI_MODEL=meta-llama/Llama-2-7b-chat-hf
   DATA_FOLDER=./data
   ```

4. **Start Analytics Agent**:
   ```bash
   npm start
   ```

---

## Remote Server

Connect to a remote LLM server on your network.

### Steps:

1. **Get server details** from your admin:
   - IP address or hostname
   - Port number
   - Model name
   - API type (Ollama or OpenAI-compatible)

2. **Configure Analytics Agent** (`.env` file):

   **If using Ollama**:
   ```env
   API_TYPE=ollama
   OLLAMA_HOST=192.168.1.100
   OLLAMA_PORT=11434
   OLLAMA_MODEL=mistral
   DATA_FOLDER=./data
   ```

   **If using OpenAI-compatible API**:
   ```env
   API_TYPE=openai
   OPENAI_HOST=192.168.1.100
   OPENAI_PORT=8000
   OPENAI_MODEL=model-name
   DATA_FOLDER=./data
   ```

3. **Start Analytics Agent**:
   ```bash
   npm start
   ```

---

## Troubleshooting

### "Connection Refused" Error

**LM Studio**:
- Make sure local server is started (click "Start Server" button)
- Check port number matches (usually 1234)

**Ollama**:
- Run `ollama serve` in terminal
- Check if Ollama is running: `curl http://localhost:11434/api/tags`

**Remote Server**:
- Verify network connectivity: `ping <server-ip>`
- Check firewall settings
- Ensure port is accessible: `telnet <server-ip> <port>`

### "Model Not Found" Error

**LM Studio**:
- Check model name in the UI
- Use exact name from LM Studio (case-sensitive)

**Ollama**:
- List available models: `ollama list`
- Pull model if needed: `ollama pull <model-name>`

**Remote Server**:
- Ask admin for correct model name
- Model name must match exactly

### Slow Responses

**Try a smaller model**:
- LM Studio: Use 7B parameter models instead of 13B or larger
- Ollama: Use `mistral` or `llama2:7b` instead of larger variants

**Check system resources**:
- Close other applications
- Ensure sufficient RAM (8GB minimum for 7B models)
- Use GPU acceleration if available

### API Key Issues

If you see authentication errors:
1. Check `OPENAI_API_KEY` is set correctly
2. Ensure no extra spaces or quotes
3. For services that don't need a key, leave it blank

---

## Testing Your Configuration

After configuring, test the connection:

1. **Start the agent**:
   ```bash
   npm start
   ```

2. **Check the banner**:
   - Should show your API type (OPENAI or OLLAMA)
   - Should show correct host and port
   - Should show model name

3. **Load sample data**:
   ```
   /load
   ```

4. **Ask a simple question**:
   ```
   What is 2+2?
   ```

   If you get a response, everything is working!

5. **Try analytics**:
   ```
   What error occurs most frequently?
   ```

---

## Recommended Setup for Beginners

**Best for most users**: LM Studio
- ✅ Easy to install
- ✅ User-friendly interface
- ✅ Good model selection
- ✅ Built-in server
- ✅ Works offline

**Recommended model**: Mistral-7B-Instruct
- Fast inference
- Good reasoning
- Works on 8GB RAM
- Excellent for analytics tasks

**Configuration**:
```env
API_TYPE=openai
OPENAI_HOST=127.0.0.1
OPENAI_PORT=1234
OPENAI_MODEL=mistral-7b-instruct
DATA_FOLDER=./data
```

---

## Need Help?

1. Check [OPENAI_API_SUPPORT.md](OPENAI_API_SUPPORT.md) for detailed documentation
2. Review [README.md](README.md) for general usage
3. See [USAGE_GUIDE.md](USAGE_GUIDE.md) for query examples

## Comparison

| Service | Ease of Use | Speed | Quality | Cost |
|---------|-------------|-------|---------|------|
| **LM Studio** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free |
| **Ollama** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free |
| **OpenAI API** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Paid |
| **Text Gen WebUI** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | Free |
| **vLLM** | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free |

**Legend**: ⭐⭐⭐⭐⭐ = Excellent, ⭐ = Poor
