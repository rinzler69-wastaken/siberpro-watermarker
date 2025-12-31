# API Documentation

## WatermarkEngine API

### Constructor

```javascript
const engine = new WatermarkEngine(config);
```

**Parameters:**
- `config` (Object, optional) - Configuration object

**Returns:** WatermarkEngine instance

---

### Methods

#### loadCoverImage(file)

Load and prepare cover image for watermarking.

```javascript
const imageData = await engine.loadCoverImage(file);
```

**Parameters:**
- `file` (File) - Image file object

**Returns:** Promise<ImageData>

**Throws:**
- Error if file validation fails
- Error if image loading fails

---

#### loadWatermarkImage(file)

Load watermark image.

```javascript
const watermark = await engine.loadWatermarkImage(file);
```

**Parameters:**
- `file` (File) - Watermark image file

**Returns:** Promise<ImageData>

---

#### embed(options)

Embed watermark into cover image.

```javascript
const result = await engine.embed({
  algorithm: 'lsb',
  password: 'secret123',
  lsb: {
    bits: 2,
    channel: 'rgb',
    pattern: 'optimized'
  }
});
```

**Parameters:**
- `options` (Object)
  - `algorithm` (string) - Algorithm to use ('lsb', 'dct', 'dwt')
  - `password` (string, optional) - Encryption password
  - `lsb` (Object, optional) - LSB-specific options
    - `bits` (number) - Number of bits (1-4)
    - `channel` (string) - Color channel ('rgb', 'r', 'g', 'b')
    - `pattern` (string) - Embedding pattern ('sequential', 'random', 'optimized')
    - `strength` (number) - Embedding strength (1-10)

**Returns:** Promise<Object>
```javascript
{
  success: boolean,
  stegoImage: {
    data: Uint8ClampedArray,
    width: number,
    height: number,
    metadata: Object
  },
  metrics: {
    psnr: string,
    mse: string,
    ssim: string,
    quality: string
  },
  metadata: Object
}
```

---

#### extract(stegoImageData, options)

Extract watermark from stego image.

```javascript
const result = await engine.extract(stegoImageData, {
  algorithm: 'lsb',
  password: 'secret123',
  lsb: {
    bits: 2,
    channel: 'rgb'
  }
});
```

**Parameters:**
- `stegoImageData` (Object) - Image data containing watermark
  - `data` (Uint8ClampedArray)
  - `width` (number)
  - `height` (number)
- `options` (Object)
  - `algorithm` (string)
  - `password` (string, optional)
  - `lsb` (Object, optional)

**Returns:** Promise<Object>

---

#### batchProcess(files, options)

Process multiple images in batch.

```javascript
const results = await engine.batchProcess(files, {
  algorithm: 'lsb',
  onProgress: (percent) => console.log(`${percent}% complete`)
});
```

**Parameters:**
- `files` (Array<File>) - Array of image files
- `options` (Object)
  - `algorithm` (string)
  - `password` (string, optional)
  - `onProgress` (Function, optional) - Progress callback

**Returns:** Promise<Array<Object>>

---

#### exportStegoImage(format, quality)

Export stego image as blob.

```javascript
const blob = await engine.exportStegoImage('png', 0.95);
```

**Parameters:**
- `format` (string) - Image format ('png', 'jpeg', 'webp')
- `quality` (number) - Quality (0-1) for lossy formats

**Returns:** Promise<Blob>

---

#### getStatistics()

Get processing statistics.

```javascript
const stats = engine.getStatistics();
```

**Returns:** Object
```javascript
{
  totalEmbedded: number,
  totalExtracted: number,
  totalProcessed: number,
  averageProcessingTime: string,
  processingTimes: Array<number>
}
```

---

#### reset()

Reset engine state.

```javascript
engine.reset();
```

---

## LSBAlgorithm API

### Constructor

```javascript
const lsb = new LSBAlgorithm({
  bits: 2,
  channel: 'rgb',
  strength: 5,
  pattern: 'sequential',
  seed: 12345
});
```

---

### Methods

#### embed(coverData, watermarkData, width, height)

```javascript
const result = lsb.embed(coverData, watermarkData, width, height);
```

**Returns:**
```javascript
{
  data: Uint8ClampedArray,
  metadata: {
    algorithm: 'LSB',
    bits: number,
    channel: string,
    pattern: string,
    watermarkSize: number,
    capacity: number,
    utilizationRate: string,
    processingTime: string,
    timestamp: string
  }
}
```

---

#### extract(stegoData, width, height)

```javascript
const result = lsb.extract(stegoData, width, height);
```

---

#### calculateCapacity(width, height)

```javascript
const capacity = lsb.calculateCapacity(512, 512);
// Returns: number (bytes)
```

---

## QualityMetrics API

### Methods

#### calculatePSNR(original, modified)

Calculate Peak Signal-to-Noise Ratio.

```javascript
const psnr = metrics.calculatePSNR(originalData, modifiedData);
// Returns: number (dB)
```

---

#### calculateMSE(original, modified)

Calculate Mean Squared Error.

```javascript
const mse = metrics.calculateMSE(originalData, modifiedData);
// Returns: number
```

---

#### calculateSSIM(original, modified, width, height)

Calculate Structural Similarity Index.

```javascript
const ssim = metrics.calculateSSIM(originalData, modifiedData, width, height);
// Returns: number (0-1)
```

---

#### calculateAllMetrics(original, modified, width, height)

Calculate all quality metrics at once.

```javascript
const allMetrics = metrics.calculateAllMetrics(
  originalData,
  modifiedData,
  width,
  height
);
```

**Returns:**
```javascript
{
  psnr: string,
  mse: string,
  ssim: string,
  if: string,
  histogramChiSquare: string,
  histogramCorrelation: string,
  quality: string,
  processingTime: string
}
```

---

## CryptoUtils API

### Methods

#### encrypt(data, password)

Encrypt data with password.

```javascript
const encrypted = crypto.encrypt(data, 'password123');
```

**Returns:**
```javascript
{
  data: Uint8ClampedArray,
  salt: Uint8Array,
  iv: Uint32Array,
  hmac: Uint8Array,
  algorithm: string,
  timestamp: number
}
```

---

#### decrypt(encryptedObj, password)

Decrypt encrypted data.

```javascript
const decrypted = crypto.decrypt(encryptedObj, 'password123');
```

**Returns:** Uint8ClampedArray

**Throws:** Error if HMAC verification fails

---

## StorageManager API

### Methods

#### save(key, data, options)

```javascript
await storage.save('myData', { foo: 'bar' });
await storage.save('encrypted', data, { password: 'secret' });
```

---

#### load(key, options)

```javascript
const data = await storage.load('myData');
const dataWithDefault = await storage.load('missing', { default: {} });
```

---

#### remove(key)

```javascript
storage.remove('myData');
```

---

#### clear()

```javascript
storage.clear();
```

---

#### keys()

```javascript
const allKeys = storage.keys();
```

---

#### getSize()

```javascript
const size = storage.getSize();
// Returns: { bytes, kilobytes, megabytes }
```

---

## Logger API

### Methods

#### debug(message, data)

```javascript
logger.debug('Debug message', { details: 'info' });
```

---

#### info(message, data)

```javascript
logger.info('Operation completed', { duration: '150ms' });
```

---

#### warn(message, data)

```javascript
logger.warn('Low quality detected', { psnr: 25 });
```

---

#### error(message, error, data)

```javascript
logger.error('Operation failed', error, { operation: 'embed' });
```

---

#### time(label)

```javascript
const timer = logger.time('My Operation');
// ... do work ...
timer.end(); // Logs duration
```

---

#### getLogs(filter)

```javascript
const logs = logger.getLogs({
  level: 'ERROR',
  startDate: new Date('2025-01-01'),
  search: 'failed'
});
```

---

#### exportLogs() / exportLogsCSV()

```javascript
const json = logger.exportLogs();
const csv = logger.exportLogsCSV();
```

---

#### downloadLogs(format)

```javascript
logger.downloadLogs('json');
logger.downloadLogs('csv');
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 1001 | Invalid image |
| 1002 | Image too large |
| 1003 | Image too small |
| 1004 | Unsupported format |
| 2001 | Embed failed |
| 2002 | Extract failed |
| 2003 | No watermark found |
| 3001 | Encryption failed |
| 3002 | Decryption failed |
| 3003 | Invalid password |
| 4001 | Authentication failed |
| 4002 | Session expired |
| 5001 | Storage full |

---

## Events

The engine emits events that can be listened to:

```javascript
// Example event handling (if implemented)
engine.on('progress', (percent) => {
  console.log(`Progress: ${percent}%`);
});

engine.on('complete', (result) => {
  console.log('Operation complete:', result);
});

engine.on('error', (error) => {
  console.error('Error occurred:', error);
});
```

---

## Configuration

Complete configuration object structure:

```javascript
const config = {
  app: {
    name: string,
    version: string,
    environment: string
  },
  image: {
    maxSize: number,
    minSize: number,
    defaultSize: number,
    supportedFormats: Array<string>,
    maxFileSize: number
  },
  watermark: {
    lsb: {
      defaultBits: number,
      maxBits: number,
      defaultChannel: string,
      supportedChannels: Array<string>
    },
    dct: {
      blockSize: number,
      embeddingStrength: number
    }
  },
  crypto: {
    algorithm: string,
    iterations: number
  },
  storage: {
    provider: string,
    prefix: string,
    maxStorageSize: number
  },
  logging: {
    enabled: boolean,
    level: string,
    maxLogSize: number
  }
};
```

---

For more examples, see [EXAMPLES.md](EXAMPLES.md)
