# How to Run the Professional Watermarking System

## Quick Start Guide

### Option 1: Using a Simple HTTP Server (Recommended)

#### Using Python (if installed):
```bash
# Navigate to the project directory
cd c:\Users\hp\Documents\SIBER\watermakingapp

# Python 3
python -m http.server 8000

# Then open: http://localhost:8000
```

#### Using Node.js (if installed):
```bash
# Install http-server globally (one-time)
npm install -g http-server

# Run server
http-server -p 8000

# Then open: http://localhost:8000
```

#### Using PHP (if installed):
```bash
php -S localhost:8000

# Then open: http://localhost:8000
```

### Option 2: Using VS Code Live Server Extension

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 3: Direct File Opening (Limited Functionality)

⚠️ **Warning**: Opening index.html directly in a browser will not work due to CORS restrictions with ES6 modules.

You MUST use one of the HTTP server methods above.

## Features Available

### ✅ LSB Watermarking
- Sequential embedding
- Random embedding (more secure)
- Optimized embedding (best quality)

### ✅ DCT Watermarking
- Frequency-domain embedding
- Robust to compression

### ✅ Encryption
- Optional password protection
- AES-256-like encryption
- HMAC integrity verification

### ✅ Quality Metrics
- PSNR (Peak Signal-to-Noise Ratio)
- MSE (Mean Squared Error)
- SSIM (Structural Similarity Index)
- NC (Normalized Correlation)
- BER (Bit Error Rate)

## Usage Instructions

### Embedding a Watermark

1. **Upload Images**
   - Select a cover image (the image you want to watermark)
   - Select a watermark image (your logo/mark)

2. **Configure Settings**
   - Choose algorithm (LSB or DCT)
   - Select embedding pattern
   - Choose color channel
   - Adjust bits per pixel (LSB) or strength (DCT)
   - Enable encryption if desired

3. **Process**
   - Click "Embed Watermark"
   - View quality metrics
   - Download watermarked image

### Extracting a Watermark

1. **Upload Image**
   - Select the watermarked image

2. **Configure Settings**
   - Use the same algorithm as embedding
   - Use the same pattern as embedding
   - Enter password if encrypted

3. **Extract**
   - Click "Extract Watermark"
   - View extracted watermark

## Keyboard Shortcuts

- `Ctrl+E` - Embed watermark
- `Ctrl+X` - Extract watermark
- `Ctrl+S` - Download result
- `Ctrl+R` - Clear all

## Browser Compatibility

- ✅ Chrome/Edge (Chromium) - Recommended
- ✅ Firefox
- ✅ Safari
- ⚠️ IE11 - Not supported (uses ES6 modules)

## Troubleshooting

### Module Import Errors

**Problem**: "Failed to load module script" or CORS errors

**Solution**: Use an HTTP server (see Option 1 above). Do NOT open index.html directly.

### Images Not Loading

**Problem**: Uploaded images don't appear

**Solution**: 
- Check browser console for errors
- Ensure image format is supported (PNG, JPEG, WebP)
- Check file size (very large images may cause memory issues)

### Encryption Not Working

**Problem**: Cannot extract watermark with encryption

**Solution**:
- Use the EXACT same password as embedding
- Ensure "Watermark was Encrypted" is checked
- Use the same algorithm and pattern

## Performance Tips

1. **Image Size**: Larger images take longer to process
   - Recommended: ≤ 2048x2048 pixels
   - Maximum: 4096x4096 pixels

2. **Algorithm Selection**:
   - **LSB**: Fastest, best quality, but fragile
   - **DCT**: Slower, more robust to compression

3. **Embedding Pattern**:
   - **Sequential**: Fastest
   - **Random**: Medium speed, more secure
   - **Optimized**: Slowest, best quality

## Project Structure

```
watermakingapp/
├── index.html              # Main application page
├── login.html              # Login page (legacy)
├── package.json            # NPM configuration
├── README.md               # Project documentation
├── RUNNING.md              # This file
├── LICENSE                 # MIT License
├── .gitignore              # Git ignore rules
│
├── js/                     # JavaScript modules
│   ├── algorithms/         # Watermarking algorithms
│   │   ├── lsb.js          # LSB implementation
│   │   └── dct.js          # DCT implementation
│   ├── core/               # Core engine
│   │   └── watermark-engine.js
│   ├── controllers/        # UI controllers
│   │   └── ui-controller.js
│   ├── services/           # Services
│   │   ├── storage.js
│   │   └── logger.js
│   └── utils/              # Utilities
│       ├── crypto.js
│       └── metrics.js
│
├── config/                 # Configuration
│   ├── config.js
│   └── constants.js
│
├── css/                    # Stylesheets
│   └── style.css
│
├── docs/                   # Documentation
│   ├── API.md              # API documentation
│   ├── EXAMPLES.md         # Usage examples
│   └── ALGORITHMS.md       # Algorithm explanations
│
├── tests/                  # Tests (to be implemented)
│
└── assets/                 # Static assets
    ├── icons/
    └── images/
```

## Next Steps

1. **Start the HTTP server** (see Option 1 above)
2. **Open the application** in your browser
3. **Upload test images** to experiment with watermarking
4. **Read the documentation** in the `docs/` folder

## Support

For issues or questions:
- Check the [API Documentation](docs/API.md)
- Review [Examples](docs/EXAMPLES.md)
- Read [Algorithm Details](docs/ALGORITHMS.md)

## License

MIT License - See LICENSE file for details

---

Made with ❤️ by SIBER Security Team
