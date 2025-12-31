/**
 * DCT (Discrete Cosine Transform) Watermarking Algorithm - Multi-bit version
 * @module algorithms/dct
 * @description Frequency domain watermarking using DCT with 8-bit embedding
 * @version 2.2.0
 */

class DCTAlgorithm {
  constructor(config = {}) {
    this.config = {
      blockSize: config.blockSize || 8,
      strength: config.strength || 30,
      bitsPerBlock: config.bitsPerBlock || 8, // Store 8 bits (full byte) per block
      coefficientIndices: config.coefficientIndices || [
        [0, 4], [1, 3], [2, 2], [3, 1], [4, 0], [1, 4], [2, 3], [3, 2] // 8 mid-frequency coefficients
      ]
    };
    
    this.cosineTable = this.precomputeCosineTable();
    this.embeddedWatermarkSize = null;
  }

  /**
   * Embed watermark using DCT (8 bits per block)
   */
  embed(coverData, watermarkData, width, height) {
    const startTime = performance.now();
    
    try {
      const stegoData = new Uint8ClampedArray(coverData);
      const blockSize = this.config.blockSize;
      
      const blocksX = Math.floor(width / blockSize);
      const blocksY = Math.floor(height / blockSize);
      const totalBlocks = blocksX * blocksY;
      
      // Calculate watermark size (1 byte per block)
      const wmPixels = totalBlocks;
      const wmSize = Math.floor(Math.sqrt(wmPixels));
      const resizedWatermark = this.resizeWatermark(watermarkData, wmSize, wmSize);
      this.embeddedWatermarkSize = { width: wmSize, height: wmSize };
      
      console.log(`Embedding ${wmSize}x${wmSize} watermark into ${blocksX}x${blocksY} blocks (8 bits/block)`);
      
      const yChannel = this.extractYChannel(stegoData, width, height);
      
      let wmIndex = 0;
      for (let by = 0; by < blocksY && wmIndex < resizedWatermark.length; by++) {
        for (let bx = 0; bx < blocksX && wmIndex < resizedWatermark.length; bx++) {
          const x = bx * blockSize;
          const y = by * blockSize;
          
          const block = this.extractBlock(yChannel, x, y, width, blockSize);
          const dctBlock = this.forwardDCT(block);
          
          // Embed full byte (8 bits)
          const wmByte = resizedWatermark[wmIndex];
          this.embedByteInDCT(dctBlock, wmByte);
          
          const idctBlock = this.inverseDCT(dctBlock);
          this.placeBlock(yChannel, idctBlock, x, y, width, blockSize);
          
          wmIndex++;
        }
      }
      
      this.mergeYChannel(stegoData, yChannel, width, height);
      
      const endTime = performance.now();
      
      return {
        data: stegoData,
        metadata: {
          algorithm: 'DCT-8bit',
          blockSize: blockSize,
          strength: this.config.strength,
          watermarkSize: `${wmSize}x${wmSize}`,
          watermarkBytes: wmIndex,
          processingTime: (endTime - startTime).toFixed(2),
          timestamp: new Date().toISOString()
        }
      };
      
    } catch (error) {
      throw new Error(`DCT Embed Error: ${error.message}`);
    }
  }

  /**
   * Extract watermark using DCT (8 bits per block)
   */
  extract(stegoData, width, height, watermarkWidth = null, watermarkHeight = null) {
    const startTime = performance.now();
    
    try {
      const blockSize = this.config.blockSize;
      const yChannel = this.extractYChannel(stegoData, width, height);
      
      const blocksX = Math.floor(width / blockSize);
      const blocksY = Math.floor(height / blockSize);
      
      const wmSize = watermarkWidth || (this.embeddedWatermarkSize ? this.embeddedWatermarkSize.width : Math.floor(Math.sqrt(blocksX * blocksY)));
      
      console.log(`Extracting ${wmSize}x${wmSize} watermark from ${blocksX}x${blocksY} blocks (8 bits/block)`);
      
      const extractedData = [];
      
      for (let by = 0; by < blocksY && extractedData.length < wmSize * wmSize; by++) {
        for (let bx = 0; bx < blocksX && extractedData.length < wmSize * wmSize; bx++) {
          const x = bx * blockSize;
          const y = by * blockSize;
          
          const block = this.extractBlock(yChannel, x, y, width, blockSize);
          const dctBlock = this.forwardDCT(block);
          
          // Extract full byte (8 bits)
          const wmByte = this.extractByteFromDCT(dctBlock);
          extractedData.push(wmByte);
        }
      }
      
      // Convert to RGBA
      const rgbaData = new Uint8ClampedArray(wmSize * wmSize * 4);
      for (let i = 0; i < extractedData.length; i++) {
        const gray = extractedData[i];
        rgbaData[i * 4] = gray;
        rgbaData[i * 4 + 1] = gray;
        rgbaData[i * 4 + 2] = gray;
        rgbaData[i * 4 + 3] = 255;
      }
      
      const endTime = performance.now();
      
      return {
        data: rgbaData,
        width: wmSize,
        height: wmSize,
        metadata: {
          algorithm: 'DCT-8bit',
          extractedSize: `${wmSize}x${wmSize}`,
          totalBytes: extractedData.length,
          processingTime: (endTime - startTime).toFixed(2),
          timestamp: new Date().toISOString()
        }
      };
      
    } catch (error) {
      throw new Error(`DCT Extract Error: ${error.message}`);
    }
  }

  /**
   * Embed full byte (8 bits) in DCT coefficients
   */
  embedByteInDCT(dctBlock, byte) {
    const indices = this.config.coefficientIndices;
    const strength = this.config.strength;
    
    for (let i = 0; i < 8; i++) {
      const bit = (byte >> (7 - i)) & 1; // Extract bit from MSB to LSB
      const [u, v] = indices[i];
      
      if (bit === 1) {
        dctBlock[u][v] = Math.abs(dctBlock[u][v]) + strength;
      } else {
        dctBlock[u][v] = -Math.abs(dctBlock[u][v]) - strength;
      }
    }
  }

  /**
   * Extract full byte (8 bits) from DCT coefficients
   */
  extractByteFromDCT(dctBlock) {
    const indices = this.config.coefficientIndices;
    let byte = 0;
    
    for (let i = 0; i < 8; i++) {
      const [u, v] = indices[i];
      const bit = dctBlock[u][v] > 0 ? 1 : 0;
      byte |= (bit << (7 - i)); // Reconstruct byte from MSB to LSB
    }
    
    return byte;
  }

  /**
   * Resize watermark to target dimensions (bilinear interpolation)
   */
  resizeWatermark(watermarkData, targetWidth, targetHeight) {
    const totalPixels = watermarkData.length / 4;
    const sourceWidth = Math.sqrt(totalPixels);
    const sourceHeight = sourceWidth;
    
    const resized = new Uint8ClampedArray(targetWidth * targetHeight);
    
    for (let y = 0; y < targetHeight; y++) {
      for (let x = 0; x < targetWidth; x++) {
        const srcX = (x / targetWidth) * sourceWidth;
        const srcY = (y / targetHeight) * sourceHeight;
        
        const x0 = Math.floor(srcX);
        const y0 = Math.floor(srcY);
        const x1 = Math.min(x0 + 1, sourceWidth - 1);
        const y1 = Math.min(y0 + 1, sourceHeight - 1);
        
        const fx = srcX - x0;
        const fy = srcY - y0;
        
        const idx00 = (y0 * sourceWidth + x0) * 4;
        const idx10 = (y0 * sourceWidth + x1) * 4;
        const idx01 = (y1 * sourceWidth + x0) * 4;
        const idx11 = (y1 * sourceWidth + x1) * 4;
        
        const v00 = (watermarkData[idx00] + watermarkData[idx00 + 1] + watermarkData[idx00 + 2]) / 3;
        const v10 = (watermarkData[idx10] + watermarkData[idx10 + 1] + watermarkData[idx10 + 2]) / 3;
        const v01 = (watermarkData[idx01] + watermarkData[idx01 + 1] + watermarkData[idx01 + 2]) / 3;
        const v11 = (watermarkData[idx11] + watermarkData[idx11 + 1] + watermarkData[idx11 + 2]) / 3;
        
        const value = v00 * (1 - fx) * (1 - fy) +
                     v10 * fx * (1 - fy) +
                     v01 * (1 - fx) * fy +
                     v11 * fx * fy;
        
        resized[y * targetWidth + x] = Math.round(value);
      }
    }
    
    return resized;
  }

  /**
   * Forward DCT (2D)
   */
  forwardDCT(block) {
    const N = this.config.blockSize;
    const dct = new Array(N).fill(0).map(() => new Array(N).fill(0));
    
    for (let u = 0; u < N; u++) {
      for (let v = 0; v < N; v++) {
        let sum = 0;
        for (let x = 0; x < N; x++) {
          for (let y = 0; y < N; y++) {
            sum += block[x][y] * 
                   this.cosineTable[u][x] * 
                   this.cosineTable[v][y];
          }
        }
        
        const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
        const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
        dct[u][v] = 0.25 * cu * cv * sum;
      }
    }
    
    return dct;
  }

  /**
   * Inverse DCT (2D)
   */
  inverseDCT(dct) {
    const N = this.config.blockSize;
    const block = new Array(N).fill(0).map(() => new Array(N).fill(0));
    
    for (let x = 0; x < N; x++) {
      for (let y = 0; y < N; y++) {
        let sum = 0;
        for (let u = 0; u < N; u++) {
          for (let v = 0; v < N; v++) {
            const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
            const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
            sum += cu * cv * dct[u][v] * 
                   this.cosineTable[u][x] * 
                   this.cosineTable[v][y];
          }
        }
        block[x][y] = Math.max(0, Math.min(255, Math.round(0.25 * sum)));
      }
    }
    
    return block;
  }

  /**
   * Precompute cosine table
   */
  precomputeCosineTable() {
    const N = this.config.blockSize;
    const table = new Array(N).fill(0).map(() => new Array(N).fill(0));
    
    for (let k = 0; k < N; k++) {
      for (let n = 0; n < N; n++) {
        table[k][n] = Math.cos((Math.PI * k * (2 * n + 1)) / (2 * N));
      }
    }
    
    return table;
  }

  /**
   * Extract Y channel (luminance)
   */
  extractYChannel(rgbaData, width, height) {
    const yChannel = new Array(height).fill(0).map(() => new Array(width).fill(0));
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = rgbaData[idx];
        const g = rgbaData[idx + 1];
        const b = rgbaData[idx + 2];
        
        yChannel[y][x] = 0.299 * r + 0.587 * g + 0.114 * b;
      }
    }
    
    return yChannel;
  }

  /**
   * Merge Y channel back to RGBA
   */
  mergeYChannel(rgbaData, yChannel, width, height) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const oldY = 0.299 * rgbaData[idx] + 0.587 * rgbaData[idx + 1] + 0.114 * rgbaData[idx + 2];
        const newY = yChannel[y][x];
        const delta = newY - oldY;
        
        rgbaData[idx] = Math.max(0, Math.min(255, rgbaData[idx] + delta));
        rgbaData[idx + 1] = Math.max(0, Math.min(255, rgbaData[idx + 1] + delta));
        rgbaData[idx + 2] = Math.max(0, Math.min(255, rgbaData[idx + 2] + delta));
      }
    }
  }

  /**
   * Extract block from channel
   */
  extractBlock(channel, x, y, width, blockSize) {
    const block = new Array(blockSize).fill(0).map(() => new Array(blockSize).fill(0));
    
    for (let i = 0; i < blockSize; i++) {
      for (let j = 0; j < blockSize; j++) {
        block[i][j] = channel[y + i][x + j];
      }
    }
    
    return block;
  }

  /**
   * Place block back to channel
   */
  placeBlock(channel, block, x, y, width, blockSize) {
    for (let i = 0; i < blockSize; i++) {
      for (let j = 0; j < blockSize; j++) {
        channel[y + i][x + j] = block[i][j];
      }
    }
  }
}

// Make available globally for non-module scripts
if (typeof window !== 'undefined') {
  window.DCTAlgorithm = DCTAlgorithm;
}