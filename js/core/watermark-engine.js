/**
 * Watermark Engine - Core Controller
 * @module core/watermark-engine
 * @description Main watermarking engine coordinating all operations
 * @version 2.0.0
 */

class WatermarkEngine {
  constructor(config = {}) {
    this.config = Object.assign({}, AppConfig, config);
    
    // Initialize components
    this.storage = new StorageManager(this.config.storage);
    this.logger = new Logger(this.config.logging);
    this.metrics = new QualityMetrics();
    this.crypto = new CryptoUtils();
    
    // Initialize algorithms
    this.algorithms = {
      lsb: new LSBAlgorithm(),
      dct: new DCTAlgorithm()
    };
    
    // State management
    this.state = {
      coverImage: null,
      watermarkImage: null,
      stegoImage: null,
      extractedWatermark: null,
      currentAlgorithm: 'lsb',
      processing: false
    };
    
    // Statistics
    this.stats = this.loadStatistics();
    
    this.logger.info('WatermarkEngine initialized', { version: this.config.app.version });
  }

  /**
   * Load cover image
   */
  async loadCoverImage(file) {
    const timer = this.logger.time('Load cover image');
    
    try {
      this.validateFile(file);
      const imageData = await this.fileToImageData(file);
      
      this.state.coverImage = imageData;
      this.logger.info('Cover image loaded', {
        width: imageData.width,
        height: imageData.height,
        size: file.size
      });
      
      timer.end();
      return imageData;
      
    } catch (error) {
      this.logger.error('Failed to load cover image', error);
      throw error;
    }
  }

  /**
   * Load watermark image
   */
  async loadWatermarkImage(file) {
    const timer = this.logger.time('Load watermark image');
    
    try {
      this.validateFile(file);
      const imageData = await this.fileToImageData(file);
      
      this.state.watermarkImage = imageData;
      this.logger.info('Watermark image loaded', {
        width: imageData.width,
        height: imageData.height
      });
      
      timer.end();
      return imageData;
      
    } catch (error) {
      this.logger.error('Failed to load watermark image', error);
      throw error;
    }
  }

  /**
   * Embed watermark
   */
  async embed(options = {}) {
    const timer = this.logger.time('Embed watermark');
    
    try {
      if (this.state.processing) {
        throw new Error('Already processing');
      }
      
      this.state.processing = true;
      
      // Validate inputs
      this.validateEmbedInputs();
      
      // Get algorithm
      const algorithmType = options.algorithm || this.state.currentAlgorithm;
      const algorithm = this.algorithms[algorithmType];
      
      if (!algorithm) {
        throw new Error(`Unknown algorithm: ${algorithmType}`);
      }
      
      // Configure algorithm
      if (options.lsb) {
        algorithm.config = Object.assign(algorithm.config, options.lsb);
      }
      
      // Prepare data
      const coverData = this.state.coverImage.data;
      const watermarkData = this.prepareWatermarkData(this.state.watermarkImage);
      const width = this.state.coverImage.width;
      const height = this.state.coverImage.height;
      
      // Encrypt watermark if password provided
      let processedWatermark = watermarkData;
      if (options.password) {
        this.logger.info('Encrypting watermark');
        const encrypted = this.crypto.encrypt(watermarkData, options.password);
        processedWatermark = encrypted.data;
      }
      
      // Embed watermark
      this.logger.info('Embedding watermark', {
        algorithm: algorithmType,
        encrypted: !!options.password
      });
      
      const result = algorithm.embed(
        coverData,
        processedWatermark,
        width,
        height
      );
      
      // Calculate quality metrics
      const qualityMetrics = this.metrics.calculateAllMetrics(
        coverData,
        result.data,
        width,
        height
      );
      
      // Store result
      this.state.stegoImage = {
        data: result.data,
        width: width,
        height: height,
        metadata: {
          ...result.metadata,
          quality: qualityMetrics,
          encrypted: !!options.password
        }
      };
      
      // Update statistics
      this.updateStatistics('embed', result.metadata.processingTime);
      
      // Save to history
      await this.saveToHistory('embed', {
        algorithm: algorithmType,
        metrics: qualityMetrics,
        timestamp: new Date().toISOString()
      });
      
      this.logger.info('Watermark embedded successfully', {
        psnr: qualityMetrics.psnr,
        processingTime: result.metadata.processingTime
      });
      
      timer.end();
      this.state.processing = false;
      
      return {
        success: true,
        stegoImage: this.state.stegoImage,
        metrics: qualityMetrics,
        metadata: result.metadata
      };
      
    } catch (error) {
      this.state.processing = false;
      this.logger.error('Embed failed', error);
      throw error;
    }
  }

  /**
   * Extract watermark
   */
  async extract(stegoImageData, options = {}) {
    const timer = this.logger.time('Extract watermark');
    
    try {
      if (this.state.processing) {
        throw new Error('Already processing');
      }
      
      this.state.processing = true;
      
      // Get algorithm
      const algorithmType = options.algorithm || this.state.currentAlgorithm;
      const algorithm = this.algorithms[algorithmType];
      
      if (!algorithm) {
        throw new Error(`Unknown algorithm: ${algorithmType}`);
      }
      
      // Configure algorithm
      if (options.lsb) {
        algorithm.config = Object.assign(algorithm.config, options.lsb);
      }
      
      // Extract watermark
      this.logger.info('Extracting watermark', {
        algorithm: algorithmType
      });
      
      const result = algorithm.extract(
        stegoImageData.data,
        stegoImageData.width,
        stegoImageData.height
      );
      
      // Decrypt if password provided
      let extractedData = result.data;
      if (options.password) {
        this.logger.info('Decrypting watermark');
        try {
          extractedData = this.crypto.decrypt(
            { data: extractedData },
            options.password
          );
        } catch (error) {
          this.logger.warn('Decryption failed - wrong password?');
        }
      }
      
      // Store result
      this.state.extractedWatermark = {
        data: extractedData,
        width: stegoImageData.width,
        height: stegoImageData.height,
        metadata: result.metadata
      };
      
      // Update statistics
      this.updateStatistics('extract', result.metadata.processingTime);
      
      // Save to history
      await this.saveToHistory('extract', {
        algorithm: algorithmType,
        timestamp: new Date().toISOString()
      });
      
      this.logger.info('Watermark extracted successfully', {
        processingTime: result.metadata.processingTime
      });
      
      timer.end();
      this.state.processing = false;
      
      return {
        success: true,
        watermark: this.state.extractedWatermark,
        metadata: result.metadata
      };
      
    } catch (error) {
      this.state.processing = false;
      this.logger.error('Extract failed', error);
      throw error;
    }
  }

  /**
   * Batch processing
   */
  async batchProcess(files, options = {}) {
    const results = [];
    const total = files.length;
    
    this.logger.info(`Starting batch processing: ${total} files`);
    
    for (let i = 0; i < files.length; i++) {
      try {
        await this.loadCoverImage(files[i]);
        const result = await this.embed(options);
        
        results.push({
          file: files[i].name,
          success: true,
          result: result
        });
        
        // Progress callback
        if (options.onProgress) {
          options.onProgress((i + 1) / total * 100);
        }
        
      } catch (error) {
        results.push({
          file: files[i].name,
          success: false,
          error: error.message
        });
      }
    }
    
    this.logger.info(`Batch processing completed: ${results.filter(r => r.success).length}/${total} successful`);
    
    return results;
  }

  /**
   * Validate file
   */
  validateFile(file) {
    if (!file) {
      throw new Error('No file provided');
    }
    
    if (!this.config.image.supportedFormats.includes(file.type)) {
      throw new Error(`Unsupported format: ${file.type}`);
    }
    
    if (file.size > this.config.image.maxFileSize) {
      throw new Error(`File too large: ${file.size} bytes (max: ${this.config.image.maxFileSize})`);
    }
  }

  /**
   * Validate embed inputs
   */
  validateEmbedInputs() {
    if (!this.state.coverImage) {
      throw new Error('Cover image not loaded');
    }
    
    if (!this.state.watermarkImage) {
      throw new Error('Watermark image not loaded');
    }
  }

  /**
   * Convert file to ImageData
   */
  async fileToImageData(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        resolve(imageData);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Prepare watermark data
   */
  prepareWatermarkData(imageData) {
    // Convert to grayscale
    const data = imageData.data;
    const grayscale = new Uint8ClampedArray(Math.floor(data.length / 4));
    
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      grayscale[j] = Math.floor((data[i] + data[i + 1] + data[i + 2]) / 3);
    }
    
    return grayscale;
  }

  /**
   * Load statistics
   */
  loadStatistics() {
    return this.storage.load('statistics', {
      default: {
        totalEmbedded: 0,
        totalExtracted: 0,
        totalProcessed: 0,
        averageProcessingTime: 0,
        processingTimes: []
      }
    });
  }

  /**
   * Update statistics
   */
  updateStatistics(operation, processingTime) {
    this.stats.totalProcessed++;
    
    if (operation === 'embed') {
      this.stats.totalEmbedded++;
    } else if (operation === 'extract') {
      this.stats.totalExtracted++;
    }
    
    this.stats.processingTimes.push(parseFloat(processingTime));
    
    // Keep only last 100 times
    if (this.stats.processingTimes.length > 100) {
      this.stats.processingTimes.shift();
    }
    
    // Calculate average
    this.stats.averageProcessingTime = (
      this.stats.processingTimes.reduce((a, b) => a + b, 0) / 
      this.stats.processingTimes.length
    ).toFixed(2);
    
    this.storage.save('statistics', this.stats);
  }

  /**
   * Save to history
   */
  async saveToHistory(operation, data) {
    const history = await this.storage.load('history', { default: [] });
    
    history.push({
      operation,
      data,
      timestamp: new Date().toISOString()
    });
    
    // Keep only last 50 entries
    if (history.length > 50) {
      history.shift();
    }
    
    await this.storage.save('history', history);
  }

  /**
   * Get statistics
   */
  getStatistics() {
    return this.stats;
  }

  /**
   * Reset state
   */
  reset() {
    this.state = {
      coverImage: null,
      watermarkImage: null,
      stegoImage: null,
      extractedWatermark: null,
      currentAlgorithm: 'lsb',
      processing: false
    };
    
    this.logger.info('Engine state reset');
  }

  /**
   * Export stego image
   */
  exportStegoImage(format = 'png', quality = 0.95) {
    if (!this.state.stegoImage) {
      throw new Error('No stego image available');
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = this.state.stegoImage.width;
    canvas.height = this.state.stegoImage.height;
    
    const ctx = canvas.getContext('2d');
    const imageData = new ImageData(
      this.state.stegoImage.data,
      this.state.stegoImage.width,
      this.state.stegoImage.height
    );
    ctx.putImageData(imageData, 0, 0);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, `image/${format}`, quality);
    });
  }
}

// Export for ES6 modules
export { WatermarkEngine };
export default WatermarkEngine;
