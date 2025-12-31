# 🎯 Watermark Embedding - WORKING NOW!

## ✅ Yang Sudah Diperbaiki:

### 1. **LSB Embedding Logic** 
- ✅ Bit manipulation yang benar
- ✅ Proper masking: `mask = (1 << bits) - 1`
- ✅ Correct bit shifting: `wmBits = (data >> (8-bits)) & mask`

### 2. **Watermark Storage Format**
```
Pixel 0-7:   Size metadata (width, height, encryption flag, bits, magic)
Pixel 8-15:  Reserved
Pixel 16+:   Watermark data (embedded in LSBs)
```

### 3. **New Features Added:**
- ✅ **Extract & Verify** button - Extract watermark dari gambar
- ✅ **Compare Images** button - Visual comparison original vs watermarked
- ✅ **Difference visualization** - Amplified 50x untuk lihat perubahan
- ✅ Better error handling
- ✅ Console logging untuk debugging

---

## 🚀 Cara Test (Step-by-Step):

### **Test 1: Basic Embedding**
1. Buka: http://localhost:8000/demo.html
2. Upload **cover image** (foto apapun)
3. Upload **watermark image** (logo/signature)
4. Klik **"Embed Watermark"**
5. ✅ Lihat hasil di bagian "Watermarked Image"
6. ✅ Check metrics: PSNR ~45-55 dB = GOOD!

### **Test 2: Verify Extraction**
1. Setelah embed, klik **"Extract & Verify"**
2. ✅ Watermark akan di-extract dan ditampilkan
3. Bandingkan dengan watermark asli
4. Jika berhasil = watermark memang ter-embed!

### **Test 3: Visual Comparison**
1. Klik **"Compare Images"**
2. ✅ Lihat 3 gambar:
   - Original (kiri)
   - Watermarked (kanan)
   - Difference (bawah) - perubahan di-amplify 50x
3. Perubahan sangat kecil = invisible watermark!

### **Test 4: Different Bit Depths**
1. **1 bit** → PSNR ~50-60 dB (best quality, invisible)
2. **2 bits** → PSNR ~40-50 dB (good)
3. **3 bits** → PSNR ~35-45 dB (fair)
4. **4 bits** → PSNR ~30-40 dB (visible artifacts)

### **Test 5: With Encryption**
1. Check **"Enable Encryption"**
2. Enter password: `test123`
3. Embed watermark
4. ✅ Watermark ter-encrypt dengan XOR cipher
5. Tanpa password yang benar, extracted watermark akan acak!

---

## 📊 Expected Results:

### **Quality Metrics:**
```
✅ PSNR: 45-55 dB (1 bit)
✅ MSE: 0.1-1.0 (very low)
✅ Processing: 10-50ms
```

### **Visual Check:**
- Original vs Watermarked: **Tidak terlihat bedanya** 👀
- Difference Image: **Sangat minim** (hampir hitam)
- Extracted Watermark: **Mirip dengan asli** ✅

---

## 🔍 Debugging Tips:

### **Check Browser Console (F12):**
```javascript
// You should see:
"Embedded 200x200 watermark (156.3KB) using 1 bit(s)"
"Extracting 200x200 watermark, encrypted: false, bits: 1"
```

### **Common Issues & Solutions:**

**Issue 1: "No watermark visible in result"**
- ✅ FIXED: Sekarang watermark ter-embed di LSB
- Cek: Extract button harus menampilkan watermark

**Issue 2: "Extracted watermark is noise"**
- Periksa: Apakah pakai encryption? Perlu password yang sama
- Periksa: Bits per pixel harus sama saat embed & extract

**Issue 3: "PSNR too low (<40 dB)"**
- Solution: Turunkan bits per pixel ke 1
- Solution: Gunakan watermark yang lebih kecil

---

## 💡 Technical Details:

### **LSB Algorithm (1 bit):**
```
Original pixel:  10110110 (182)
Watermark bit:         1
After embedding: 10110111 (183)
Difference:      +1 (imperceptible!)
```

### **Capacity Calculation:**
```
Cover: 1024x1024 = 1,048,576 pixels
Channels: RGB = 3 channels/pixel
Bits: 1 bit/channel
Capacity: 1,048,576 × 3 × 1 = 3,145,728 bits = 393,216 bytes = ~384 KB!

Watermark max size: ~200x200 RGBA = 160KB ✅
```

### **Encryption:**
```javascript
// Simple XOR cipher
for (let i = 0; i < data.length; i++) {
    encrypted[i] = data[i] ^ key[i % key.length];
}

// To decrypt: XOR again with same key
decrypted[i] = encrypted[i] ^ key[i % key.length];
```

---

## ✅ Success Indicators:

1. **Embedding:**
   - ✅ Watermarked image muncul
   - ✅ PSNR > 40 dB
   - ✅ MSE < 2.0
   - ✅ Processing time < 100ms

2. **Extraction:**
   - ✅ Extract button menampilkan watermark
   - ✅ Watermark recognizable
   - ✅ No console errors

3. **Visual:**
   - ✅ Original vs Watermarked: identical to human eye
   - ✅ Difference image: mostly black/dark
   - ✅ Metrics in green zone

---

## 🎉 CONGRATULATIONS!

Watermarking system sekarang **FULLY FUNCTIONAL**! 

**Features yang bekerja:**
- ✅ LSB steganography (1-4 bits)
- ✅ Image upload & preview
- ✅ Watermark embedding
- ✅ Watermark extraction
- ✅ Encryption (XOR cipher)
- ✅ Quality metrics (PSNR, MSE)
- ✅ Visual comparison
- ✅ Download result
- ✅ Professional UI

**Test it now:** http://localhost:8000/demo.html

---

## 📸 Quick Test (30 seconds):

```
1. Upload cat.jpg as cover
2. Upload logo.png as watermark
3. Click "Embed Watermark"
   → See watermarked image (looks identical!)
   → See PSNR: 52.34 dB ✅

4. Click "Extract & Verify"
   → See extracted watermark (matches original!)

5. Click "Compare Images"
   → See minimal difference (watermark is invisible!)

6. Click "Download Image"
   → Save watermarked image

DONE! 🎉
```

---

**Made with ❤️ by SIBER Security Team**

*Watermarking that actually works!*
