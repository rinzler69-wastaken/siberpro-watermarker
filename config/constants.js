/**
 * Application Constants
 * @module constants
 * @description Immutable constants used throughout the application
 * @version 2.0.0
 */

const Constants = {
  // Algorithm Types
  ALGORITHMS: {
    LSB: 'lsb',
    DCT: 'dct',
    DWT: 'dwt',
    SVD: 'svd',
    HYBRID: 'hybrid'
  },

  // Color Channels
  CHANNELS: {
    RED: 'r',
    GREEN: 'g',
    BLUE: 'b',
    RGB: 'rgb',
    ALPHA: 'a'
  },

  // Processing Status
  STATUS: {
    IDLE: 'idle',
    LOADING: 'loading',
    PROCESSING: 'processing',
    SUCCESS: 'success',
    ERROR: 'error',
    CANCELLED: 'cancelled'
  },

  // User Roles
  ROLES: {
    ADMIN: 'administrator',
    USER: 'user',
    GUEST: 'guest',
    PREMIUM: 'premium'
  },

  // Event Types
  EVENTS: {
    IMAGE_LOADED: 'image:loaded',
    IMAGE_PROCESSED: 'image:processed',
    WATERMARK_EMBEDDED: 'watermark:embedded',
    WATERMARK_EXTRACTED: 'watermark:extracted',
    ERROR_OCCURRED: 'error:occurred',
    AUTH_SUCCESS: 'auth:success',
    AUTH_FAILED: 'auth:failed',
    SESSION_EXPIRED: 'session:expired'
  },

  // Storage Keys
  STORAGE_KEYS: {
    USER_SESSION: 'user_session',
    USER_PREFERENCES: 'user_preferences',
    PROCESSING_HISTORY: 'processing_history',
    STATISTICS: 'app_statistics',
    CACHE: 'app_cache',
    LOGS: 'app_logs'
  },

  // Error Codes
  ERROR_CODES: {
    // Image Errors (1xxx)
    INVALID_IMAGE: 1001,
    IMAGE_TOO_LARGE: 1002,
    IMAGE_TOO_SMALL: 1003,
    UNSUPPORTED_FORMAT: 1004,
    LOAD_FAILED: 1005,

    // Watermark Errors (2xxx)
    EMBED_FAILED: 2001,
    EXTRACT_FAILED: 2002,
    NO_WATERMARK_FOUND: 2003,
    WATERMARK_CORRUPTED: 2004,
    CAPACITY_EXCEEDED: 2005,

    // Crypto Errors (3xxx)
    ENCRYPTION_FAILED: 3001,
    DECRYPTION_FAILED: 3002,
    INVALID_PASSWORD: 3003,
    KEY_GENERATION_FAILED: 3004,

    // Auth Errors (4xxx)
    AUTH_FAILED: 4001,
    SESSION_EXPIRED: 4002,
    INVALID_TOKEN: 4003,
    ACCESS_DENIED: 4004,
    ACCOUNT_LOCKED: 4005,

    // Storage Errors (5xxx)
    STORAGE_FULL: 5001,
    STORAGE_UNAVAILABLE: 5002,
    DATA_CORRUPTED: 5003,

    // Network Errors (6xxx)
    NETWORK_ERROR: 6001,
    TIMEOUT: 6002,
    API_ERROR: 6003
  },

  // Quality Thresholds
  QUALITY: {
    EXCELLENT: { min: 45, label: 'Excellent' },
    GOOD: { min: 35, label: 'Good' },
    FAIR: { min: 25, label: 'Fair' },
    POOR: { min: 0, label: 'Poor' }
  },

  // Image Format MIME Types
  MIME_TYPES: {
    JPEG: 'image/jpeg',
    PNG: 'image/png',
    WEBP: 'image/webp',
    BMP: 'image/bmp',
    GIF: 'image/gif'
  },

  // Keyboard Shortcuts
  SHORTCUTS: {
    SAVE: 'Ctrl+S',
    EXPORT: 'Ctrl+E',
    IMPORT: 'Ctrl+I',
    CLEAR: 'Ctrl+D',
    UNDO: 'Ctrl+Z',
    REDO: 'Ctrl+Y',
    HELP: 'F1',
    SETTINGS: 'Ctrl+,',
    LOGOUT: 'Ctrl+L'
  },

  // Regular Expressions
  REGEX: {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
    USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
    HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
  },

  // File Size Units
  FILE_SIZE: {
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024
  },

  // Time Units
  TIME: {
    SECOND: 1000,
    MINUTE: 60 * 1000,
    HOUR: 60 * 60 * 1000,
    DAY: 24 * 60 * 60 * 1000
  },

  // DCT Quantization Tables
  DCT_QUANTIZATION: {
    JPEG_LUMINANCE: [
      16, 11, 10, 16, 24, 40, 51, 61,
      12, 12, 14, 19, 26, 58, 60, 55,
      14, 13, 16, 24, 40, 57, 69, 56,
      14, 17, 22, 29, 51, 87, 80, 62,
      18, 22, 37, 56, 68, 109, 103, 77,
      24, 35, 55, 64, 81, 104, 113, 92,
      49, 64, 78, 87, 103, 121, 120, 101,
      72, 92, 95, 98, 112, 100, 103, 99
    ]
  },

  // Wavelet Filters (Haar)
  WAVELET_FILTERS: {
    HAAR: {
      LP: [0.7071067811865476, 0.7071067811865476],  // Low-pass
      HP: [-0.7071067811865476, 0.7071067811865476]  // High-pass
    }
  },

  // Performance Benchmarks
  BENCHMARKS: {
    FAST: 100,      // ms
    MEDIUM: 500,    // ms
    SLOW: 1000      // ms
  },

  // UI Messages
  MESSAGES: {
    SUCCESS: {
      EMBED: 'Watermark berhasil di-embed ke gambar',
      EXTRACT: 'Watermark berhasil diekstraksi',
      SAVE: 'File berhasil disimpan',
      EXPORT: 'Data berhasil diexport',
      IMPORT: 'Data berhasil diimport'
    },
    ERROR: {
      GENERIC: 'Terjadi kesalahan. Silakan coba lagi.',
      NO_IMAGE: 'Silakan upload gambar terlebih dahulu',
      INVALID_INPUT: 'Input tidak valid',
      OPERATION_FAILED: 'Operasi gagal dilakukan'
    },
    WARNING: {
      LARGE_FILE: 'File terlalu besar, proses mungkin memakan waktu',
      LOW_QUALITY: 'Kualitas hasil mungkin tidak optimal',
      UNSAVED_CHANGES: 'Ada perubahan yang belum disimpan'
    }
  }
};

// Freeze to make immutable
Object.freeze(Constants);
Object.freeze(Constants.ALGORITHMS);
Object.freeze(Constants.CHANNELS);
Object.freeze(Constants.STATUS);
Object.freeze(Constants.ROLES);
Object.freeze(Constants.ERROR_CODES);

// Export for ES6 modules
export { Constants };
export const CONSTANTS = Constants;
export default Constants;
