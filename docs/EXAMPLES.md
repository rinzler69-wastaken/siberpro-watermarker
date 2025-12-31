# Usage Examples

## Basic Embedding

```javascript
// Initialize engine
const engine = new WatermarkEngine();

// Load images
const coverFile = document.getElementById('coverInput').files[0];
const watermarkFile = document.getElementById('watermarkInput').files[0];

await engine.loadCoverImage(coverFile);
await engine.loadWatermarkImage(watermarkFile);

// Embed with default settings
const result = await engine.embed();

console.log(`PSNR: ${result.metrics.psnr} dB`);
console.log(`Quality: ${result.metrics.quality}`);

// Download result
const blob = await engine.exportStegoImage('png');
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'watermarked.png';
a.click();
```

---

## Advanced LSB Embedding

```javascript
// 2-bit LSB with optimized pattern
const result = await engine.embed({
  algorithm: 'lsb',
  lsb: {
    bits: 2,
    channel: 'rgb',
    pattern: 'optimized',
    strength: 7
  }
});
```

---

## Encrypted Watermark

```javascript
// Embed with encryption
const result = await engine.embed({
  algorithm: 'lsb',
  password: 'mySecretPassword123',
  lsb: {
    bits: 2,
    channel: 'rgb'
  }
});

// Extract with decryption
const extracted = await engine.extract(stegoImageData, {
  algorithm: 'lsb',
  password: 'mySecretPassword123',
  lsb: {
    bits: 2,
    channel: 'rgb'
  }
});
```

---

## DCT Watermarking

```javascript
// Use DCT algorithm for robustness
const result = await engine.embed({
  algorithm: 'dct',
  dct: {
    blockSize: 8,
    strength: 50,
    coefficientIndex: [4, 5, 6]
  }
});
```

---

## Batch Processing

```javascript
// Process multiple images
const files = Array.from(document.getElementById('fileInput').files);

const results = await engine.batchProcess(files, {
  algorithm: 'lsb',
  onProgress: (percent) => {
    document.getElementById('progress').style.width = `${percent}%`;
    document.getElementById('progressText').textContent = `${percent.toFixed(1)}%`;
  }
});

// Check results
const successful = results.filter(r => r.success).length;
console.log(`${successful}/${results.length} images processed successfully`);

// Download all
results.forEach(async (result, index) => {
  if (result.success) {
    const blob = await engine.exportStegoImage('png');
    downloadBlob(blob, `watermarked_${index}.png`);
  }
});
```

---

## Quality Metrics Comparison

```javascript
// Test different algorithms
const algorithms = ['lsb', 'dct'];
const results = {};

for (const algo of algorithms) {
  const result = await engine.embed({ algorithm: algo });
  results[algo] = result.metrics;
}

// Compare
console.table({
  'LSB': {
    PSNR: results.lsb.psnr,
    SSIM: results.lsb.ssim,
    Quality: results.lsb.quality
  },
  'DCT': {
    PSNR: results.dct.psnr,
    SSIM: results.dct.ssim,
    Quality: results.dct.quality
  }
});
```

---

## Custom Storage

```javascript
// Save watermarked image metadata
const storage = new StorageManager({ prefix: 'watermark_' });

await storage.save('lastOperation', {
  algorithm: 'lsb',
  timestamp: new Date().toISOString(),
  metrics: result.metrics,
  settings: {
    bits: 2,
    channel: 'rgb'
  }
});

// Load later
const lastOp = await storage.load('lastOperation');
console.log('Last operation:', lastOp);
```

---

## Advanced Logging

```javascript
// Create custom logger
const logger = new Logger({
  level: 'debug',
  enableConsole: true,
  enableStorage: true
});

// Time operations
const timer = logger.time('Watermark Embedding');

try {
  const result = await engine.embed({...});
  logger.info('Embedding successful', {
    psnr: result.metrics.psnr,
    fileSize: result.stegoImage.data.length
  });
} catch (error) {
  logger.error('Embedding failed', error);
} finally {
  timer.end();
}

// Export logs
logger.downloadLogs('json');
```

---

## Real-time Preview

```javascript
// Show preview while processing
async function embedWithPreview() {
  const previewCanvas = document.getElementById('preview');
  const ctx = previewCanvas.getContext('2d');
  
  // Original
  drawImageData(ctx, engine.state.coverImage);
  
  // Embed
  const result = await engine.embed();
  
  // Result
  setTimeout(() => {
    const imageData = new ImageData(
      result.stegoImage.data,
      result.stegoImage.width,
      result.stegoImage.height
    );
    drawImageData(ctx, imageData);
  }, 500);
}

function drawImageData(ctx, imageData) {
  ctx.putImageData(imageData, 0, 0);
}
```

---

## Watermark Verification

```javascript
// Embed original watermark
const embedResult = await engine.embed();

// Extract and compare
const extractResult = await engine.extract(embedResult.stegoImage);

// Calculate similarity
const metrics = new QualityMetrics();
const nc = metrics.calculateNC(
  engine.state.watermarkImage.data,
  extractResult.watermark.data
);

const ber = metrics.calculateBER(
  engine.state.watermarkImage.data,
  extractResult.watermark.data
);

console.log(`Normalized Correlation: ${nc.toFixed(4)}`);
console.log(`Bit Error Rate: ${ber.toFixed(2)}%`);

if (nc > 0.85 && ber < 5) {
  console.log('✓ Watermark verified successfully');
} else {
  console.log('✗ Watermark verification failed');
}
```

---

## Error Handling

```javascript
try {
  await engine.loadCoverImage(file);
} catch (error) {
  if (error.message.includes('Unsupported format')) {
    showError('Please upload a PNG, JPEG, or WebP image');
  } else if (error.message.includes('too large')) {
    showError('Image file is too large (max 10MB)');
  } else {
    showError('Failed to load image: ' + error.message);
  }
}
```

---

## Configuration Override

```javascript
// Custom configuration
const engine = new WatermarkEngine({
  image: {
    maxSize: 2048,
    maxFileSize: 5 * 1024 * 1024 // 5MB
  },
  watermark: {
    lsb: {
      defaultBits: 3,
      defaultChannel: 'g' // Green channel only
    }
  },
  logging: {
    level: 'debug'
  }
});
```

---

## Export/Import Settings

```javascript
// Export settings
const settings = {
  algorithm: 'lsb',
  lsb: { bits: 2, channel: 'rgb', pattern: 'optimized' },
  password: btoa('mysecret') // Base64 encoded
};

localStorage.setItem('watermarkSettings', JSON.stringify(settings));

// Import settings
const savedSettings = JSON.parse(localStorage.getItem('watermarkSettings'));
savedSettings.password = atob(savedSettings.password); // Decode

const result = await engine.embed(savedSettings);
```

---

## Statistics Dashboard

```javascript
// Get statistics
const stats = engine.getStatistics();

// Display
document.getElementById('totalProcessed').textContent = stats.totalProcessed;
document.getElementById('totalEmbedded').textContent = stats.totalEmbedded;
document.getElementById('totalExtracted').textContent = stats.totalExtracted;
document.getElementById('avgTime').textContent = `${stats.averageProcessingTime}ms`;

// Chart data
const chartData = {
  labels: ['Embedded', 'Extracted'],
  datasets: [{
    data: [stats.totalEmbedded, stats.totalExtracted],
    backgroundColor: ['#3b82f6', '#10b981']
  }]
};
```

---

## Complete Workflow

```javascript
class WatermarkWorkflow {
  constructor() {
    this.engine = new WatermarkEngine();
    this.logger = new Logger();
    this.storage = new StorageManager();
  }
  
  async process(coverFile, watermarkFile, options = {}) {
    const workflow = this.logger.group('Watermark Workflow');
    
    try {
      // Step 1: Load images
      this.logger.info('Loading images');
      await this.engine.loadCoverImage(coverFile);
      await this.engine.loadWatermarkImage(watermarkFile);
      
      // Step 2: Validate
      this.logger.info('Validating inputs');
      this.validateInputs();
      
      // Step 3: Embed
      this.logger.info('Embedding watermark');
      const result = await this.engine.embed(options);
      
      // Step 4: Verify quality
      this.logger.info('Verifying quality');
      this.verifyQuality(result.metrics);
      
      // Step 5: Save
      this.logger.info('Saving result');
      await this.saveResult(result);
      
      // Step 6: Cleanup
      this.engine.reset();
      
      workflow.end();
      return result;
      
    } catch (error) {
      this.logger.error('Workflow failed', error);
      workflow.end();
      throw error;
    }
  }
  
  validateInputs() {
    const { coverImage, watermarkImage } = this.engine.state;
    
    if (coverImage.width < 128 || coverImage.height < 128) {
      throw new Error('Cover image too small');
    }
    
    if (watermarkImage.width > coverImage.width || 
        watermarkImage.height > coverImage.height) {
      throw new Error('Watermark larger than cover image');
    }
  }
  
  verifyQuality(metrics) {
    const psnr = parseFloat(metrics.psnr);
    
    if (psnr < 30) {
      this.logger.warn('Low PSNR detected', { psnr });
    } else {
      this.logger.info('Quality acceptable', { psnr });
    }
  }
  
  async saveResult(result) {
    await this.storage.save('lastResult', {
      timestamp: new Date().toISOString(),
      metrics: result.metrics,
      metadata: result.metadata
    });
  }
}

// Usage
const workflow = new WatermarkWorkflow();
const result = await workflow.process(coverFile, watermarkFile, {
  algorithm: 'lsb',
  lsb: { bits: 2, channel: 'rgb' }
});
```

---

For API reference, see [API.md](API.md)
