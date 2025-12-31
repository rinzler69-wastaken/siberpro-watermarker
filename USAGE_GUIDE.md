# Watermarking App - Usage Guide

## ✨ New Features: Shutterstock-Style Visible Watermarks

The app now supports **visible watermarks** similar to Shutterstock, in addition to invisible steganography.

## 🚀 Quick Start

### 1. Open the Application
- Open `index.html` in your web browser
- Or run `server.js` for a local server

### 2. Upload Images

#### Step 1: Upload Images
1. **Cover Image**: Click or drag & drop your main image
2. **Watermark Image**: Upload your watermark/logo (PNG with transparency recommended)

### 3. Choose Watermark Type

#### Option A: Visible Watermark (Recommended - Shutterstock Style)
**Perfect for:**
- Protecting images from unauthorized use
- Preview/demo images
- Social media posts
- Image portfolios

**Settings:**
- **Position Options:**
  - `Tiled`: Repeating pattern across entire image (like Shutterstock)
  - `Diagonal`: Diagonal repeating pattern
  - `Center`: Single watermark in center
  - `Corners`: Watermark in all four corners
  - `Bottom Right`: Single watermark in bottom-right

- **Opacity**: 0.1 to 1.0 (0.3 recommended for subtle protection)
- **Size**: 10% to 80% of cover image (30% recommended)

#### Option B: Invisible Watermark (LSB Steganography)
**Perfect for:**
- Hidden copyright information
- Authentication and verification
- Covert data embedding

**Settings:**
- **Pattern**: Sequential, Random, or Optimized
- **Channel**: RGB, Red, Green, or Blue
- **Bits Per Pixel**: 1-4 (1 recommended for best quality)

#### Option C: Invisible DCT Watermark
**Perfect for:**
- Robust watermarking
- Compression-resistant embedding

### 4. Apply Watermark
1. Click **"Embed Watermark"** button
2. Wait for processing (usually < 1 second)
3. Preview the result

### 5. Download
1. Choose format (PNG recommended for visible watermarks)
2. Adjust quality if needed
3. Click **"Download Watermarked Image"**

## 📊 Understanding Quality Metrics

### For Visible Watermarks:
- **Type**: Visible
- **Position**: Where watermark is placed
- **Opacity**: Transparency level
- **Processing Time**: How long it took

### For Invisible Watermarks:
- **PSNR** (Peak Signal-to-Noise Ratio):
  - > 40 dB: Excellent quality (invisible to human eye)
  - 30-40 dB: Good quality
  - < 30 dB: Visible degradation

- **MSE** (Mean Squared Error):
  - Lower is better
  - < 1: Excellent
  - 1-10: Good
  - > 10: Poor

## 🎨 Best Practices

### For Visible Watermarks:
1. **Logo Design**: Use PNG with transparency for best results
2. **Opacity**: Start with 0.3, adjust based on image
3. **Position**: 
   - Use "Tiled" for maximum protection
   - Use "Bottom Right" for minimal intrusion
4. **Size**: 20-40% for good balance

### For Invisible Watermarks:
1. **Bits Per Pixel**: Use 1 for best quality
2. **Pattern**: Use "Random" for security, "Optimized" for quality
3. **Channel**: RGB for maximum capacity
4. **Save Format**: Use PNG (lossless) to preserve watermark

## 🔐 Extraction (Invisible Watermarks Only)

1. Switch to **"Extract Watermark"** tab
2. Upload the watermarked image
3. Use same settings as embedding
4. If encrypted, enter the same password
5. Click **"Extract Watermark"**

**Note**: Extraction only works for invisible LSB watermarks, not visible overlays.

## 🐛 Troubleshooting

### Watermark Not Visible
- **Solution**: You may be using "Invisible" mode. Switch to "Visible Watermark" type.

### Watermark Too Strong/Weak
- **Solution**: Adjust opacity slider (0.2-0.5 range works best)

### Extraction Failed
- **Solution**: 
  - Ensure you used same settings for embedding
  - Check if image was compressed (use PNG)
  - Verify password if encryption was used

### Image Too Large
- **Solution**: Images are automatically resized to 800px max dimension

## 💡 Tips

1. **For Maximum Protection**: Use visible tiled watermark with 0.4-0.5 opacity
2. **For Subtle Branding**: Use bottom-right position with 0.2-0.3 opacity
3. **For Hidden Data**: Use invisible LSB with 1 bit per pixel
4. **Logo Tips**: Use white logo on transparent background for best visibility

## 🔄 Batch Processing
Coming soon! Will allow watermarking multiple images at once.

## 📝 Examples

### Example 1: Shutterstock-Style Protection
```
Type: Visible Watermark
Position: Tiled
Opacity: 0.3
Size: 30%
```

### Example 2: Subtle Corner Logo
```
Type: Visible Watermark
Position: Bottom Right
Opacity: 0.4
Size: 20%
```

### Example 3: Hidden Copyright
```
Type: Invisible LSB
Pattern: Random
Bits: 1
Channel: RGB
```

## 🆘 Support

For issues or questions:
1. Check this guide
2. Review console logs (F12 in browser)
3. Check `README.md` for technical details
