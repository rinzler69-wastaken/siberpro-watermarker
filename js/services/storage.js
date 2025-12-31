/**
 * Storage Manager
 * @module services/storage
 * @description Professional data persistence and management
 * @version 2.0.0
 */

class StorageManager {
  constructor(config = {}) {
    this.prefix = config.prefix || 'watermark_';
    this.compression = config.compression !== false;
    this.encryption = config.encryption || false;
    this.maxSize = config.maxSize || 5 * 1024 * 1024; // 5MB
    this.provider = config.provider || 'localStorage';
  }

  /**
   * Save data with automatic serialization
   */
  async save(key, data, options = {}) {
    try {
      const fullKey = this.prefix + key;
      let processedData = data;
      
      // Serialize if object
      if (typeof data === 'object') {
        processedData = JSON.stringify(data);
      }
      
      // Compress if enabled
      if (this.compression && !options.skipCompression) {
        processedData = this.compress(processedData);
      }
      
      // Encrypt if enabled
      if (this.encryption && options.password) {
        processedData = await this.encrypt(processedData, options.password);
      }
      
      // Check size
      if (processedData.length > this.maxSize) {
        throw new Error(`Data exceeds maximum size of ${this.maxSize} bytes`);
      }
      
      // Save with metadata
      const entry = {
        data: processedData,
        timestamp: Date.now(),
        version: '2.0.0',
        compressed: this.compression && !options.skipCompression,
        encrypted: this.encryption && options.password,
        type: typeof data
      };
      
      this.provider === 'localStorage' 
        ? localStorage.setItem(fullKey, JSON.stringify(entry))
        : sessionStorage.setItem(fullKey, JSON.stringify(entry));
      
      return true;
      
    } catch (error) {
      console.error(`Storage save error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Load data with automatic deserialization
   */
  async load(key, options = {}) {
    try {
      const fullKey = this.prefix + key;
      
      const stored = this.provider === 'localStorage'
        ? localStorage.getItem(fullKey)
        : sessionStorage.getItem(fullKey);
      
      if (!stored) {
        return options.default || null;
      }
      
      const entry = JSON.parse(stored);
      let data = entry.data;
      
      // Decrypt if needed
      if (entry.encrypted && options.password) {
        data = await this.decrypt(data, options.password);
      }
      
      // Decompress if needed
      if (entry.compressed) {
        data = this.decompress(data);
      }
      
      // Deserialize if object
      if (entry.type === 'object') {
        data = JSON.parse(data);
      }
      
      return data;
      
    } catch (error) {
      console.error(`Storage load error: ${error.message}`);
      return options.default || null;
    }
  }

  /**
   * Remove item
   */
  remove(key) {
    const fullKey = this.prefix + key;
    this.provider === 'localStorage'
      ? localStorage.removeItem(fullKey)
      : sessionStorage.removeItem(fullKey);
  }

  /**
   * Clear all items with prefix
   */
  clear() {
    const storage = this.provider === 'localStorage' ? localStorage : sessionStorage;
    const keys = Object.keys(storage).filter(k => k.startsWith(this.prefix));
    keys.forEach(key => storage.removeItem(key));
  }

  /**
   * Get all keys
   */
  keys() {
    const storage = this.provider === 'localStorage' ? localStorage : sessionStorage;
    return Object.keys(storage)
      .filter(k => k.startsWith(this.prefix))
      .map(k => k.replace(this.prefix, ''));
  }

  /**
   * Check if key exists
   */
  exists(key) {
    const fullKey = this.prefix + key;
    const storage = this.provider === 'localStorage' ? localStorage : sessionStorage;
    return storage.getItem(fullKey) !== null;
  }

  /**
   * Get storage size
   */
  getSize() {
    const storage = this.provider === 'localStorage' ? localStorage : sessionStorage;
    let totalSize = 0;
    
    for (let key in storage) {
      if (key.startsWith(this.prefix)) {
        totalSize += storage[key].length;
      }
    }
    
    return {
      bytes: totalSize,
      kilobytes: (totalSize / 1024).toFixed(2),
      megabytes: (totalSize / (1024 * 1024)).toFixed(2)
    };
  }

  /**
   * Simple compression using Run-Length Encoding
   */
  compress(data) {
    if (typeof data !== 'string') {
      data = String(data);
    }
    
    let compressed = '';
    let count = 1;
    
    for (let i = 0; i < data.length; i++) {
      if (data[i] === data[i + 1]) {
        count++;
      } else {
        compressed += data[i] + (count > 1 ? count : '');
        count = 1;
      }
    }
    
    return compressed.length < data.length ? compressed : data;
  }

  /**
   * Simple decompression
   */
  decompress(data) {
    let decompressed = '';
    let i = 0;
    
    while (i < data.length) {
      const char = data[i];
      let count = '';
      
      i++;
      while (i < data.length && /\d/.test(data[i])) {
        count += data[i];
        i++;
      }
      
      decompressed += char.repeat(count || 1);
    }
    
    return decompressed;
  }

  /**
   * Simple encryption placeholder
   */
  async encrypt(data, password) {
    // In production, use Web Crypto API
    return btoa(data); // Base64 encoding as placeholder
  }

  /**
   * Simple decryption placeholder
   */
  async decrypt(data, password) {
    // In production, use Web Crypto API
    return atob(data); // Base64 decoding as placeholder
  }

  /**
   * Export all data
   */
  exportAll() {
    const keys = this.keys();
    const exported = {};
    
    keys.forEach(key => {
      exported[key] = this.load(key);
    });
    
    return exported;
  }

  /**
   * Import data
   */
  importAll(data) {
    for (let key in data) {
      this.save(key, data[key]);
    }
  }

  /**
   * Get metadata for key
   */
  getMetadata(key) {
    const fullKey = this.prefix + key;
    const storage = this.provider === 'localStorage' ? localStorage : sessionStorage;
    const stored = storage.getItem(fullKey);
    
    if (!stored) return null;
    
    try {
      const entry = JSON.parse(stored);
      return {
        timestamp: entry.timestamp,
        version: entry.version,
        compressed: entry.compressed,
        encrypted: entry.encrypted,
        type: entry.type,
        size: stored.length
      };
    } catch {
      return null;
    }
  }
}

// Export for ES6 modules
export { StorageManager };
export default StorageManager;
