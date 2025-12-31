# Watermarking Algorithms Explained

## LSB (Least Significant Bit) Steganography

### Overview
LSB steganography is a spatial domain technique that embeds data by replacing the least significant bits of pixel values.

### How It Works

#### Bit Representation
```
Original pixel: 11010110 (214)
Watermark bit:  1
Result pixel:   11010111 (215)
                       ↑ LSB changed
```

#### Multi-bit Embedding
```
2-bit LSB:
Original: 11010110
Bits:     11
Result:   11010111
                ↑↑ 2 LSBs changed
```

### Advantages
- **High capacity** - Can embed large amounts of data
- **Fast processing** - O(n) complexity
- **Simple implementation** - Straightforward algorithm
- **Imperceptible** - Changes invisible to human eye

### Disadvantages
- **Fragile** - Sensitive to image modifications
- **Lossy compression** - Lost during JPEG compression
- **Statistical detection** - Detectable with analysis

### Implementation Details

#### Sequential Pattern
```javascript
for (let i = 0; i < pixels.length; i++) {
  pixel[i] = (pixel[i] & 0xFE) | watermarkBit;
}
```

#### Random Pattern (Pseudo-random)
```javascript
indices = generateRandomIndices(seed);
for (let idx of indices) {
  pixel[idx] = (pixel[idx] & 0xFE) | watermarkBit;
}
```

#### Optimized Pattern (Smooth Regions)
```javascript
smoothRegions = findLowVarianceAreas(image);
for (let region of smoothRegions) {
  embedInRegion(region, watermark);
}
```

### Quality Analysis
```
PSNR typically: 45-52 dB
MSE typically: < 1.0
Capacity: High (up to 3 bits/channel)
Robustness: Low
```

---

## DCT (Discrete Cosine Transform)

### Overview
DCT operates in frequency domain, embedding watermark in transform coefficients. Used in JPEG compression.

### Mathematics

#### Forward DCT (2D)
```
F(u,v) = (2/N) * C(u) * C(v) * Σ Σ f(x,y) * 
         cos[(2x+1)uπ/2N] * cos[(2y+1)vπ/2N]

where:
C(u) = 1/√2 if u=0, else 1
```

#### Inverse DCT
```
f(x,y) = (2/N) * Σ Σ C(u) * C(v) * F(u,v) *
         cos[(2x+1)uπ/2N] * cos[(2y+1)vπ/2N]
```

### Frequency Bands
```
┌─────────────────┐
│ DC  │ Low │ Mid │
├─────┼─────┼─────┤
│ Low │ Mid │High │
├─────┼─────┼─────┤
│ Mid │High │High │
└─────────────────┘

DC = Average intensity
Low = Gradual changes
Mid = Texture details
High = Sharp edges
```

### Embedding Strategy

#### Mid-Frequency Coefficients
```javascript
// Embed in indices [4, 5, 6]
dctBlock[4] = dctBlock[4] + alpha * watermarkBit;
dctBlock[5] = dctBlock[5] + alpha * watermarkBit;
dctBlock[6] = dctBlock[6] + alpha * watermarkBit;
```

#### Why Mid-Frequency?
- **Low-frequency**: Too visible
- **Mid-frequency**: Good balance (robust + imperceptible)
- **High-frequency**: Lost in compression

### Advantages
- **Robust** - Survives JPEG compression
- **Perceptual** - Based on human vision
- **Standard** - JPEG/MPEG compatible

### Disadvantages
- **Slower** - More computational overhead
- **Lower capacity** - Less embedding space
- **Block artifacts** - Possible at low quality

### Quality Analysis
```
PSNR typically: 38-45 dB
MSE typically: 1.0-5.0
Capacity: Medium
Robustness: High (JPEG resistant)
```

---

## DWT (Discrete Wavelet Transform)

### Overview
DWT decomposes image into multiple scales and orientations, allowing multi-resolution analysis.

### Wavelet Decomposition

#### Haar Wavelet
```
h[0] = 0.7071  (Low-pass filter)
h[1] = 0.7071
g[0] = -0.7071 (High-pass filter)
g[1] = 0.7071
```

#### Decomposition Levels
```
Original Image
      ↓
  ┌───────┬───────┐
  │  LL1  │  LH1  │  Level 1
  ├───────┼───────┤
  │  HL1  │  HH1  │
  └───────┴───────┘
      ↓
  ┌───┬───┬───────┐
  │LL2│LH2│  LH1  │  Level 2
  ├───┼───┤       │
  │HL2│HH2│       │
  ├───┴───┼───────┤
  │  HL1  │  HH1  │
  └───────┴───────┘

Where:
LL = Low-Low (Approximation)
LH = Low-High (Horizontal details)
HL = High-Low (Vertical details)
HH = High-High (Diagonal details)
```

### Embedding Strategy
```javascript
// Embed in LL subband (most robust)
LL[i] = LL[i] + alpha * watermark[i];

// Or LH, HL for different characteristics
```

### Advantages
- **Multi-resolution** - Works at different scales
- **Adaptive** - Can choose embedding location
- **Robust** - Good against various attacks
- **Flexible** - Multiple decomposition levels

### Disadvantages
- **Complex** - More difficult implementation
- **Slower** - Higher computational cost
- **Border effects** - Artifacts at image edges

### Quality Analysis
```
PSNR typically: 40-47 dB
MSE typically: 0.5-3.0
Capacity: Medium
Robustness: Very High
```

---

## SVD (Singular Value Decomposition)

### Overview
SVD decomposes image matrix into singular values, which are stable under perturbations.

### Mathematics
```
A = U * S * V^T

where:
A = Image matrix
U = Left singular vectors
S = Singular values (diagonal matrix)
V = Right singular vectors
```

### Embedding
```javascript
// Modify singular values
S[i] = S[i] + alpha * watermark[i];

// Reconstruct
A' = U * S' * V^T
```

### Advantages
- **Extremely robust** - Singular values stable
- **Geometric invariance** - Resistant to scaling/rotation
- **High quality** - Minimal visual distortion

### Disadvantages
- **Very slow** - O(n³) complexity
- **Low capacity** - Limited embedding space
- **False positives** - May detect false watermarks

---

## Hybrid Approaches

### LSB + DCT
```javascript
// Apply LSB in DCT domain
dctCoeffs = forwardDCT(image);
embeddedDCT = LSB.embed(dctCoeffs, watermark);
result = inverseDCT(embeddedDCT);
```

**Advantages:**
- Better robustness than pure LSB
- Higher capacity than pure DCT

### DWT + SVD
```javascript
// Apply SVD on DWT subbands
subbands = DWT.decompose(image);
svdEmbedded = SVD.embed(subbands.LL, watermark);
result = DWT.reconstruct(svdEmbedded, subbands);
```

**Advantages:**
- Excellent robustness
- Multi-scale embedding
- Good imperceptibility

---

## Attack Resistance Comparison

| Attack Type | LSB | DCT | DWT | SVD |
|-------------|-----|-----|-----|-----|
| JPEG Compression | ❌ | ✅ | ✅ | ✅ |
| Noise Addition | ❌ | ⚠️ | ✅ | ✅ |
| Filtering | ❌ | ⚠️ | ✅ | ✅ |
| Scaling | ❌ | ⚠️ | ✅ | ✅ |
| Rotation | ❌ | ❌ | ⚠️ | ✅ |
| Cropping | ❌ | ⚠️ | ⚠️ | ⚠️ |
| Histogram Eq. | ❌ | ⚠️ | ✅ | ✅ |

Legend: ✅ Robust | ⚠️ Moderate | ❌ Fragile

---

## Choosing the Right Algorithm

### Use LSB when:
- High capacity needed
- Fast processing required
- No compression expected
- Image won't be modified

### Use DCT when:
- JPEG compression expected
- Moderate robustness needed
- Standard compatibility important
- Image will be shared online

### Use DWT when:
- High robustness required
- Multi-scale analysis needed
- Geometric attacks expected
- Print/scan workflow

### Use SVD when:
- Maximum robustness needed
- Geometric invariance required
- Low capacity acceptable
- High computational cost OK

---

## Performance Benchmarks

### Processing Time (512x512 image)
```
LSB:  ~50ms
DCT:  ~380ms
DWT:  ~290ms
SVD:  ~1200ms
```

### Quality (Average PSNR)
```
LSB (1-bit): 51.2 dB
LSB (2-bit): 45.1 dB
DCT:         42.8 dB
DWT:         44.3 dB
SVD:         43.5 dB
```

### Robustness Score (1-10)
```
LSB: 2/10
DCT: 6/10
DWT: 8/10
SVD: 9/10
```

---

## References

1. Cox, I. J., et al. "Digital Watermarking" (2008)
2. Petitcolas, F. A., et al. "Information hiding-a survey" (1999)
3. Barni, M., et al. "Watermarking Systems Engineering" (2004)
4. Hartung, F., et al. "Multimedia watermarking techniques" (1999)

---

For implementation details, see the source code in `/js/algorithms/`
