/**
 * LSB (Least Significant Bit) Watermarking Algorithm
 * @module algorithms/lsb
 * @description Advanced LSB steganography implementation with multiple embedding strategies
 * @version 2.0.0
 */

class LSBAlgorithm {
  constructor(config = {}) {
    this.config = {
      bits: config.bits || 1,
      channel: config.channel || 'rgb',
      strength: config.strength || 5,
      pattern: config.pattern || 'sequential', // sequential, random, optimized
      seed: config.seed || 12345
    };
    
    this.rng = this.seedRandom(this.config.seed);
  }


  /**
   * Embed watermark into cover image using LSB
   * @param {Uint8ClampedArray} coverData - Cover image data
   * @param {Uint8ClampedArray} watermarkData - Watermark data
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {Object} Embedded image data and metadata
   */
  embed(coverData, watermarkData, width, height) {
    const startTime = performance.now();
    
    try {
      // Validate inputs
      this.validateInputs(coverData, watermarkData, width, height);
      
      // Prepare watermark data
      const preparedWatermark = this.prepareWatermark(watermarkData, width, height);
      
      // Create copy of cover data
      const stegoData = new Uint8ClampedArray(coverData);
      
      // Calculate capacity
      const capacity = this.calculateCapacity(width, height);
      if (preparedWatermark.length > capacity) {
        throw new Error(`Watermark too large. Max: ${capacity} bytes, Got: ${preparedWatermark.length} bytes`);
      }
      
      // Embed based on pattern
      switch (this.config.pattern) {
        case 'random':
          this.embedRandom(stegoData, preparedWatermark);
          break;
        case 'optimized':
          this.embedOptimized(stegoData, preparedWatermark, coverData);
          break;
        default:
          this.embedSequential(stegoData, preparedWatermark);
      }
      
      const endTime = performance.now();
      
      return {
        data: stegoData,
        metadata: {
          algorithm: 'LSB',
          bits: this.config.bits,
          channel: this.config.channel,
          pattern: this.config.pattern,
          watermarkSize: preparedWatermark.length,
          capacity: capacity,
          utilizationRate: (preparedWatermark.length / capacity * 100).toFixed(2),
          processingTime: (endTime - startTime).toFixed(2),
          timestamp: new Date().toISOString()
        }
      };
      
    } catch (error) {
      throw new Error(`LSB Embed Error: ${error.message}`);
    }
  }

  /**
   * Extract watermark from stego image
   * @param {Uint8ClampedArray} stegoData - Stego image data
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {Object} Extracted watermark and metadata
   */
  extract(stegoData, width, height) {
    const startTime = performance.now();
    
    try {
      const totalPixels = width * height;
      const extractedData = new Uint8ClampedArray(totalPixels * 4);
      
      // Extract based on pattern
      switch (this.config.pattern) {
        case 'random':
          this.extractRandom(stegoData, extractedData);
          break;
        case 'optimized':
          this.extractOptimized(stegoData, extractedData);
          break;
        default:
          this.extractSequential(stegoData, extractedData);
      }
      
      const endTime = performance.now();
      
      return {
        data: extractedData,
        metadata: {
          algorithm: 'LSB',
          bits: this.config.bits,
          channel: this.config.channel,
          extractedSize: extractedData.length,
          processingTime: (endTime - startTime).toFixed(2),
          timestamp: new Date().toISOString()
        }
      };
      
    } catch (error) {
      throw new Error(`LSB Extract Error: ${error.message}`);
    }
  }

  /**
   * Sequential embedding pattern
   */
  embedSequential(stegoData, watermarkData) {
    const mask = (1 << this.config.bits) - 1;
    const clearMask = ~mask & 0xFF;
    const channels = this.getChannelIndices();
    
    let wmIndex = 0;
    
    for (let i = 0; i < stegoData.length && wmIndex < watermarkData.length; i += 4) {
      for (let ch of channels) {
        if (wmIndex >= watermarkData.length) break;
        
        const wmValue = watermarkData[wmIndex];
        const lsbs = (wmValue >> (8 - this.config.bits)) & mask;
        
        stegoData[i + ch] = (stegoData[i + ch] & clearMask) | lsbs;
        wmIndex++;
      }
    }
  }

  /**
   * Random embedding pattern (pseudo-random)
   */
  embedRandom(stegoData, watermarkData) {
    const mask = (1 << this.config.bits) - 1;
    const clearMask = ~mask & 0xFF;
    const channels = this.getChannelIndices();
    const totalPixels = Math.floor(stegoData.length / 4);
    
    // Generate random indices
    const indices = this.generateRandomIndices(totalPixels, watermarkData.length);
    
    let wmIndex = 0;
    for (let idx of indices) {
      if (wmIndex >= watermarkData.length) break;
      
      const pixelIdx = idx * 4;
      const ch = channels[wmIndex % channels.length];
      
      const wmValue = watermarkData[wmIndex];
      const lsbs = (wmValue >> (8 - this.config.bits)) & mask;
      
      stegoData[pixelIdx + ch] = (stegoData[pixelIdx + ch] & clearMask) | lsbs;
      wmIndex++;
    }
  }

  /**
   * Optimized embedding (embeds in smooth regions)
   */
  embedOptimized(stegoData, watermarkData, coverData) {
    const mask = (1 << this.config.bits) - 1;
    const clearMask = ~mask & 0xFF;
    const channels = this.getChannelIndices();
    
    // Find smooth regions (low variance areas)
    const smoothPixels = this.findSmoothRegions(coverData);
    
    let wmIndex = 0;
    for (let pixelIdx of smoothPixels) {
      if (wmIndex >= watermarkData.length) break;
      
      const ch = channels[wmIndex % channels.length];
      const wmValue = watermarkData[wmIndex];
      const lsbs = (wmValue >> (8 - this.config.bits)) & mask;
      
      stegoData[pixelIdx + ch] = (stegoData[pixelIdx + ch] & clearMask) | lsbs;
      wmIndex++;
    }
  }

  /**
   * Sequential extraction
   */
  extractSequential(stegoData, extractedData) {
    const mask = (1 << this.config.bits) - 1;
    const channels = this.getChannelIndices();
    
    let extractIndex = 0;
    
    for (let i = 0; i < stegoData.length && extractIndex < extractedData.length; i += 4) {
      for (let ch of channels) {
        if (extractIndex >= extractedData.length) break;
        
        const lsbs = stegoData[i + ch] & mask;
        const scaledValue = (lsbs / mask) * 255;
        
        extractedData[extractIndex] = scaledValue;
        extractedData[extractIndex + 1] = scaledValue;
        extractedData[extractIndex + 2] = scaledValue;
        extractedData[extractIndex + 3] = 255;
        
        extractIndex += 4;
      }
    }
  }

  /**
   * Random extraction
   */
  extractRandom(stegoData, extractedData) {
    const mask = (1 << this.config.bits) - 1;
    const channels = this.getChannelIndices();
    const totalPixels = Math.floor(stegoData.length / 4);
    
    const indices = this.generateRandomIndices(totalPixels, Math.floor(extractedData.length / 4));
    
    let extractIndex = 0;
    for (let idx of indices) {
      if (extractIndex >= extractedData.length) break;
      
      const pixelIdx = idx * 4;
      const ch = channels[extractIndex % channels.length];
      
      const lsbs = stegoData[pixelIdx + ch] & mask;
      const scaledValue = (lsbs / mask) * 255;
      
      extractedData[extractIndex] = scaledValue;
      extractedData[extractIndex + 1] = scaledValue;
      extractedData[extractIndex + 2] = scaledValue;
      extractedData[extractIndex + 3] = 255;
      
      extractIndex += 4;
    }
  }

  /**
   * Optimized extraction
   */
  extractOptimized(stegoData, extractedData) {
    // For extraction, we use sequential since we need cover image for optimization
    this.extractSequential(stegoData, extractedData);
  }

  /**
   * Helper: Get channel indices based on configuration
   */
  getChannelIndices() {
    const channelMap = {
      'r': [0],
      'g': [1],
      'b': [2],
      'rgb': [0, 1, 2],
      'rg': [0, 1],
      'rb': [0, 2],
      'gb': [1, 2]
    };
    return channelMap[this.config.channel] || [0, 1, 2];
  }

  /**
   * Calculate embedding capacity
   */
  calculateCapacity(width, height) {
    const channels = this.getChannelIndices();
    return width * height * channels.length;
  }

  /**
   * Prepare watermark data
   */
  prepareWatermark(watermarkData, targetWidth, targetHeight) {
    // Convert to grayscale if needed
    const grayscale = new Uint8ClampedArray(Math.floor(watermarkData.length / 4));
    for (let i = 0, j = 0; i < watermarkData.length; i += 4, j++) {
      grayscale[j] = Math.floor((watermarkData[i] + watermarkData[i + 1] + watermarkData[i + 2]) / 3);
    }
    return grayscale;
  }

  /**
   * Find smooth regions in image
   */
  findSmoothRegions(imageData) {
    const pixels = [];
    const windowSize = 3;
    
    for (let i = 0; i < imageData.length; i += 4) {
      const variance = this.calculateLocalVariance(imageData, i, windowSize);
      pixels.push({ index: i, variance: variance });
    }
    
    // Sort by variance (ascending) and return indices
    pixels.sort((a, b) => a.variance - b.variance);
    return pixels.map(p => p.index);
  }

  /**
   * Calculate local variance
   */
  calculateLocalVariance(data, index, windowSize) {
    const values = [];
    for (let j = -windowSize; j <= windowSize; j++) {
      const idx = index + j * 4;
      if (idx >= 0 && idx < data.length) {
        values.push(data[idx]);
      }
    }
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    
    return variance;
  }

  /**
   * Generate random indices using seeded RNG
   */
  generateRandomIndices(max, count) {
    const indices = new Set();
    while (indices.size < count) {
      indices.add(Math.floor(this.rng() * max));
    }
    return Array.from(indices);
  }

  /**
   * Seeded random number generator
   */
  seedRandom(seed) {
    let state = seed;
    return function() {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
  }

  /**
   * Validate inputs
   */
  validateInputs(coverData, watermarkData, width, height) {
    if (!coverData || coverData.length === 0) {
      throw new Error('Invalid cover image data');
    }
    if (!watermarkData || watermarkData.length === 0) {
      throw new Error('Invalid watermark data');
    }
    if (width <= 0 || height <= 0) {
      throw new Error('Invalid image dimensions');
    }
  }
}

// // Export for ES6 modules
// export { LSBAlgorithm };
// export default LSBAlgorithm;

// Make available globally for HTML scripts
window.LSBAlgorithm = LSBAlgorithm;

