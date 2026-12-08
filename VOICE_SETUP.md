# Voice Engine Setup Guide

This document explains how to install and configure the local voice engines (whisper.cpp for STT and Piper for TTS) for the SAYALI AI ecosystem.

## Prerequisites

- **whisper.cpp**: For local speech-to-text transcription
- **Piper**: For local text-to-speech synthesis

## 1. Installing whisper.cpp

### Option A: Pre-built binaries (Recommended)

#### Linux/macOS:
```bash
# Download latest release
wget https://github.com/ggerganov/whisper.cpp/releases/download/v1.6.4/whisper.cpp-linux-x64.tar.gz
tar -xzf whisper.cpp-linux-x64.tar.gz
sudo mv whisper.cpp/main /usr/local/bin/whisper
sudo mv whisper.cpp/libwhisper.so /usr/local/lib/
sudo ldconfig
```

#### Windows:
1. Download from: https://github.com/ggerganov/whisper.cpp/releases
2. Extract to a folder (e.g., `C:\tools\whisper.cpp`)
3. Add the folder to your PATH environment variable

### Option B: Build from source
```bash
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
make -j
sudo cp main /usr/local/bin/whisper
```

### Download Whisper Models
```bash
# Create models directory
mkdir -p ./models/whisper

# Download medium model (recommended for balance of speed/accuracy)
./models/download-ggml-model.sh medium

# Or download specific models:
# ./models/download-ggml-model.sh tiny.en
# ./models/download-ggml-model.sh base.en
# ./models/download-ggml-model.sh small.en
# ./models/download-ggml-model.sh large-v3
```

Models will be placed in `./models/whisper/` as `.bin` files.

### Verify Installation
```bash
whisper --help
whisper -m ./models/whisper/ggml-medium.bin -f test.wav
```

## 2. Installing Piper TTS

### Option A: Pre-built binaries (Recommended)

#### Linux:
```bash
# Download latest release
wget https://github.com/rhasspy/piper/releases/download/v1.2.0/piper_amd64.tar.gz
tar -xzf piper_amd64.tar.gz
sudo mv piper /usr/local/bin/
```

#### macOS:
```bash
brew install piper
```

#### Windows:
1. Download from: https://github.com/rhasspy/piper/releases
2. Extract `piper.exe` to a folder (e.g., `C:\tools\piper`)
3. Add the folder to your PATH environment variable

### Option B: Build from source
```bash
git clone https://github.com/rhasspy/piper
cd piper
mkdir build && cd build
cmake ..
make -j
sudo cp piper /usr/local/bin/
```

### Download Piper Voice Models

Models are configured in `backend/models/piper/voices.json`. Download the `.onnx` and `.onnx.json` files:

```bash
mkdir -p ./models/piper

# English (US) voices
wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/amy_low.onnx
wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/amy_low.onnx.json

wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/ryan_medium.onnx
wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/ryan_medium.onnx.json

wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/lessac_medium.onnx
wget -P ./models/piper/ https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en-us/lessac_medium.onnx.json

# Add more voices as needed from: https://huggingface.co/rhasspy/piper-voices/tree/main
```

### Verify Installation
```bash
echo "Hello, this is Piper TTS" | piper --model ./models/piper/amy_low.onnx --output_file output.wav
```

## 3. Configuration

### Environment Variables

Set these in your `.env` file or environment:

```bash
# Backend .env
WHISPER_MODEL_PATH=./models/whisper
PIPER_MODEL_PATH=./models/piper
```

The application will automatically detect the executables in PATH or common locations.

### Docker Setup

The docker-compose.yml already includes the model paths:

```yaml
environment:
  - WHISPER_MODEL_PATH=/app/models/whisper
  - PIPER_MODEL_PATH=/app/models/piper
```

Mount your models directory:
```yaml
volumes:
  - ./models:/app/models
```

## 4. Troubleshooting

### whisper.cpp not found
- Ensure `whisper` is in your PATH
- Check `backend/app/voice/whisper_local.py` `_find_whisper_executable()` for search paths
- Add custom path: `export PATH=$PATH:/path/to/whisper.cpp`

### Piper not found
- Ensure `piper` is in your PATH
- Check `backend/app/voice/piper.py` `_find_piper_executable()` for search paths
- On Windows, default search includes `C:/Program Files/Piper/piper.exe`

### Model loading errors
- Verify `.bin` files exist in `./models/whisper/`
- Verify `.onnx` and `.onnx.json` files exist in `./models/piper/`
- Check file permissions

### Performance tips
- Use smaller Whisper models (tiny, base) for faster inference
- Use GPU acceleration: `whisper.cpp` supports CUDA/Metal
- For Piper, medium quality voices are good balance

## 5. Alternative: Cloud APIs

If local setup is not feasible, you can use cloud APIs instead:

```bash
# .env
WHISPER_API_KEY=your_openai_api_key  # Uses OpenAI Whisper API
# Piper will still run locally for TTS
```

The backend automatically falls back to OpenAI Whisper API when `WHISPER_API_KEY` is set and local whisper.cpp is not available.

## Resources

- whisper.cpp: https://github.com/ggerganov/whisper.cpp
- Piper: https://github.com/rhasspy/piper
- Piper Voices: https://huggingface.co/rhasspy/piper-voices
- Model download scripts: https://github.com/ggerganov/whisper.cpp/tree/master/models