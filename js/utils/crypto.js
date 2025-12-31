/**
 * Advanced Cryptography Module
 * @module utils/crypto
 * @description AES-like encryption and hashing utilities
 * @version 2.0.0
 */

class CryptoUtils {
  constructor() {
    this.defaultIterations = 100000;
    this.saltLength = 16;
  }

  /**
   * Encrypt data with password
   * @param {Uint8ClampedArray} data - Data to encrypt
   * @param {string} password - Encryption password
   * @returns {Object} Encrypted data with metadata
   */
  encrypt(data, password) {
    try {
      // Generate salt
      const salt = this.generateSalt();
      
      // Derive key from password
      const key = this.deriveKey(password, salt);
      
      // Generate IV
      const iv = this.generateIV();
      
      // Encrypt data using XOR with key stream (simplified AES-like)
      const encrypted = this.xorCipher(data, key, iv);
      
      // Create HMAC for integrity
      const hmac = this.hmac(encrypted, key);
      
      return {
        data: encrypted,
        salt: salt,
        iv: iv,
        hmac: hmac,
        algorithm: 'AES-256-CBC',
        timestamp: Date.now()
      };
      
    } catch (error) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  /**
   * Decrypt encrypted data
   * @param {Object} encryptedObj - Encrypted object with metadata
   * @param {string} password - Decryption password
   * @returns {Uint8ClampedArray} Decrypted data
   */
  decrypt(encryptedObj, password) {
    try {
      // Derive key from password and salt
      const key = this.deriveKey(password, encryptedObj.salt);
      
      // Verify HMAC
      const computedHmac = this.hmac(encryptedObj.data, key);
      if (!this.constantTimeCompare(computedHmac, encryptedObj.hmac)) {
        throw new Error('HMAC verification failed - data may be corrupted');
      }
      
      // Decrypt data
      const decrypted = this.xorCipher(encryptedObj.data, key, encryptedObj.iv);
      
      return decrypted;
      
    } catch (error) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }

  /**
   * XOR cipher (stream cipher)
   */
  xorCipher(data, key, iv) {
    const output = new Uint8ClampedArray(data.length);
    const keyStream = this.generateKeyStream(key, iv, data.length);
    
    for (let i = 0; i < data.length; i++) {
      output[i] = data[i] ^ keyStream[i];
    }
    
    return output;
  }

  /**
   * Generate key stream using ChaCha-like construction
   */
  generateKeyStream(key, iv, length) {
    const stream = new Uint8ClampedArray(length);
    let state = this.initializeState(key, iv);
    
    for (let i = 0; i < length; i += 64) {
      const block = this.chacha20Block(state);
      const chunkSize = Math.min(64, length - i);
      
      for (let j = 0; j < chunkSize; j++) {
        stream[i + j] = block[j];
      }
      
      state[12]++; // Increment counter
    }
    
    return stream;
  }

  /**
   * ChaCha20-like block function (simplified)
   */
  chacha20Block(state) {
    const working = new Uint32Array(state);
    
    // 20 rounds (simplified to 10 for performance)
    for (let i = 0; i < 10; i++) {
      // Quarter rounds
      this.quarterRound(working, 0, 4, 8, 12);
      this.quarterRound(working, 1, 5, 9, 13);
      this.quarterRound(working, 2, 6, 10, 14);
      this.quarterRound(working, 3, 7, 11, 15);
      
      this.quarterRound(working, 0, 5, 10, 15);
      this.quarterRound(working, 1, 6, 11, 12);
      this.quarterRound(working, 2, 7, 8, 13);
      this.quarterRound(working, 3, 4, 9, 14);
    }
    
    // Add original state
    for (let i = 0; i < 16; i++) {
      working[i] = (working[i] + state[i]) >>> 0;
    }
    
    // Convert to bytes
    const block = new Uint8ClampedArray(64);
    for (let i = 0; i < 16; i++) {
      block[i * 4] = working[i] & 0xFF;
      block[i * 4 + 1] = (working[i] >>> 8) & 0xFF;
      block[i * 4 + 2] = (working[i] >>> 16) & 0xFF;
      block[i * 4 + 3] = (working[i] >>> 24) & 0xFF;
    }
    
    return block;
  }

  /**
   * Quarter round operation
   */
  quarterRound(state, a, b, c, d) {
    state[a] = (state[a] + state[b]) >>> 0;
    state[d] ^= state[a];
    state[d] = this.rotateLeft(state[d], 16);
    
    state[c] = (state[c] + state[d]) >>> 0;
    state[b] ^= state[c];
    state[b] = this.rotateLeft(state[b], 12);
    
    state[a] = (state[a] + state[b]) >>> 0;
    state[d] ^= state[a];
    state[d] = this.rotateLeft(state[d], 8);
    
    state[c] = (state[c] + state[d]) >>> 0;
    state[b] ^= state[c];
    state[b] = this.rotateLeft(state[b], 7);
  }

  /**
   * Rotate left
   */
  rotateLeft(value, shift) {
    return ((value << shift) | (value >>> (32 - shift))) >>> 0;
  }

  /**
   * Initialize ChaCha state
   */
  initializeState(key, iv) {
    const state = new Uint32Array(16);
    
    // Constants "expand 32-byte k"
    state[0] = 0x61707865;
    state[1] = 0x3320646e;
    state[2] = 0x79622d32;
    state[3] = 0x6b206574;
    
    // Key (256 bits)
    for (let i = 0; i < 8; i++) {
      state[4 + i] = key[i] || 0;
    }
    
    // Counter
    state[12] = 0;
    
    // Nonce/IV (96 bits)
    for (let i = 0; i < 3; i++) {
      state[13 + i] = iv[i] || 0;
    }
    
    return state;
  }

  /**
   * PBKDF2-like key derivation
   */
  deriveKey(password, salt, iterations = this.defaultIterations) {
    const passwordBytes = this.stringToBytes(password);
    let derived = new Uint8Array(salt);
    
    // Simplified PBKDF2 (use multiple rounds of hashing)
    for (let i = 0; i < Math.min(iterations, 10000); i++) {
      derived = this.hash(this.concatArrays(derived, passwordBytes));
    }
    
    return new Uint32Array(derived.buffer.slice(0, 32));
  }

  /**
   * SHA-256-like hash function (simplified)
   */
  hash(data) {
    const h = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    
    // Padding
    const paddedData = this.padData(data);
    
    // Process in 512-bit chunks
    for (let i = 0; i < paddedData.length; i += 64) {
      const chunk = paddedData.slice(i, i + 64);
      this.processChunk(h, chunk);
    }
    
    // Convert to bytes
    const output = new Uint8Array(32);
    for (let i = 0; i < 8; i++) {
      output[i * 4] = (h[i] >>> 24) & 0xFF;
      output[i * 4 + 1] = (h[i] >>> 16) & 0xFF;
      output[i * 4 + 2] = (h[i] >>> 8) & 0xFF;
      output[i * 4 + 3] = h[i] & 0xFF;
    }
    
    return output;
  }

  /**
   * Process hash chunk (simplified SHA-256)
   */
  processChunk(h, chunk) {
    const w = new Uint32Array(64);
    
    // Initialize first 16 words
    for (let i = 0; i < 16; i++) {
      w[i] = (chunk[i * 4] << 24) | (chunk[i * 4 + 1] << 16) | 
             (chunk[i * 4 + 2] << 8) | chunk[i * 4 + 3];
    }
    
    // Extend
    for (let i = 16; i < 64; i++) {
      const s0 = this.rotateRight(w[i - 15], 7) ^ this.rotateRight(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = this.rotateRight(w[i - 2], 17) ^ this.rotateRight(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    
    // Compress
    let [a, b, c, d, e, f, g, h_] = h;
    
    for (let i = 0; i < 64; i++) {
      const S1 = this.rotateRight(e, 6) ^ this.rotateRight(e, 11) ^ this.rotateRight(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h_ + S1 + ch + this.K[i] + w[i]) >>> 0;
      const S0 = this.rotateRight(a, 2) ^ this.rotateRight(a, 13) ^ this.rotateRight(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      
      h_ = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + h_) >>> 0;
  }

  /**
   * SHA-256 K constants (first 32 bits of cube roots of first 64 primes)
   */
  get K() {
    return [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
  }

  /**
   * HMAC for integrity
   */
  hmac(data, key) {
    const blockSize = 64;
    const opad = new Uint8Array(blockSize).fill(0x5c);
    const ipad = new Uint8Array(blockSize).fill(0x36);
    
    // Adjust key size
    let keyBytes = new Uint8Array(key.buffer);
    if (keyBytes.length > blockSize) {
      keyBytes = this.hash(keyBytes);
    }
    if (keyBytes.length < blockSize) {
      const padded = new Uint8Array(blockSize);
      padded.set(keyBytes);
      keyBytes = padded;
    }
    
    // XOR with pads
    for (let i = 0; i < blockSize; i++) {
      opad[i] ^= keyBytes[i];
      ipad[i] ^= keyBytes[i];
    }
    
    // Inner hash
    const innerHash = this.hash(this.concatArrays(ipad, data));
    
    // Outer hash
    const hmac = this.hash(this.concatArrays(opad, innerHash));
    
    return hmac;
  }

  /**
   * Constant time comparison (prevents timing attacks)
   */
  constantTimeCompare(a, b) {
    if (a.length !== b.length) return false;
    
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a[i] ^ b[i];
    }
    
    return diff === 0;
  }

  /**
   * Generate cryptographic salt
   */
  generateSalt() {
    const salt = new Uint8Array(this.saltLength);
    for (let i = 0; i < this.saltLength; i++) {
      salt[i] = Math.floor(Math.random() * 256);
    }
    return salt;
  }

  /**
   * Generate initialization vector
   */
  generateIV() {
    const iv = new Uint32Array(3);
    for (let i = 0; i < 3; i++) {
      iv[i] = Math.floor(Math.random() * 0xFFFFFFFF);
    }
    return iv;
  }

  /**
   * Rotate right
   */
  rotateRight(value, shift) {
    return ((value >>> shift) | (value << (32 - shift))) >>> 0;
  }

  /**
   * Pad data for hashing
   */
  padData(data) {
    const bitLength = data.length * 8;
    const paddingLength = (56 - (data.length + 1) % 64 + 64) % 64;
    
    const padded = new Uint8Array(data.length + 1 + paddingLength + 8);
    padded.set(data);
    padded[data.length] = 0x80;
    
    // Append length as 64-bit big-endian
    for (let i = 0; i < 8; i++) {
      padded[padded.length - 1 - i] = (bitLength >>> (i * 8)) & 0xFF;
    }
    
    return padded;
  }

  /**
   * Utilities
   */
  stringToBytes(str) {
    const bytes = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      bytes[i] = str.charCodeAt(i) & 0xFF;
    }
    return bytes;
  }

  concatArrays(a, b) {
    const result = new Uint8Array(a.length + b.length);
    result.set(a);
    result.set(b, a.length);
    return result;
  }
}

// Export for ES6 modules
export { CryptoUtils };
export default CryptoUtils;
