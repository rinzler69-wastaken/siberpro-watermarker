/**
 * Application Configuration
 * @module config
 * @description Central configuration for watermarking application
 * @version 2.0.0
 */

const AppConfig = {
  // Application Information
  app: {
    name: 'Digital Watermarking System',
    version: '2.0.0',
    environment: 'production',
    author: 'SIBER Security Team',
    description: 'Professional LSB Steganography Implementation'
  },

  // Image Processing Configuration
  image: {
    maxSize: 4096,              // Maximum image dimension
    minSize: 128,               // Minimum image dimension
    defaultSize: 512,           // Default canvas size
    supportedFormats: ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    compressionQuality: 0.95,   // JPEG compression quality
    resizeAlgorithm: 'bilinear' // Image resize algorithm
  },

  // Watermarking Algorithms Configuration
  watermark: {
    // LSB Configuration
    lsb: {
      defaultBits: 1,
      maxBits: 4,
      minBits: 1,
      defaultChannel: 'rgb',
      supportedChannels: ['rgb', 'r', 'g', 'b', 'rg', 'rb', 'gb'],
      defaultStrength: 5,
      maxStrength: 10,
      minStrength: 1
    },

    // DCT Configuration (Discrete Cosine Transform)
    dct: {
      blockSize: 8,
      quantizationTable: 'jpeg',
      coefficientIndex: [4, 5, 6],  // Mid-frequency coefficients
      embeddingStrength: 50
    },

    // DWT Configuration (Discrete Wavelet Transform)
    dwt: {
      waveletType: 'haar',
      decompositionLevel: 2,
      subbands: ['LL', 'LH', 'HL', 'HH'],
      embeddingSubband: 'LL',
      alpha: 0.1  // Embedding strength factor
    },

    // SVD Configuration (Singular Value Decomposition)
    svd: {
      embeddingStrength: 0.05,
      blockSize: 4,
      singularValueIndex: 0
    }
  },

  // Cryptography Configuration
  crypto: {
    algorithm: 'AES-256',
    keyDerivation: 'PBKDF2',
    iterations: 100000,
    saltLength: 16,
    ivLength: 16,
    hashAlgorithm: 'SHA-256'
  },

  // Authentication & Security
  auth: {
    sessionDuration: 24 * 60 * 60 * 1000, // 24 hours
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000,      // 15 minutes
    passwordMinLength: 8,
    passwordRequirements: {
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: false
    },
    tokenLength: 32
  },

  // Storage Configuration
  storage: {
    provider: 'localStorage',
    prefix: 'watermark_',
    maxStorageSize: 5 * 1024 * 1024,  // 5MB
    enableCompression: true,
    enableEncryption: false
  },

  // Quality Metrics Configuration
  metrics: {
    enablePSNR: true,
    enableMSE: true,
    enableSSIM: true,
    enableNC: true,      // Normalized Correlation
    enableBER: true,     // Bit Error Rate
    psnrThreshold: 30.0, // Minimum acceptable PSNR (dB)
    ssimThreshold: 0.90  // Minimum acceptable SSIM
  },

  // Performance Configuration
  performance: {
    enableWebWorkers: true,
    workerThreads: 4,
    batchSize: 100,
    enableCache: true,
    cacheExpiry: 60 * 60 * 1000,  // 1 hour
    enableLazyLoading: true
  },

  // UI Configuration
  ui: {
    theme: 'dark',
    language: 'id',
    enableAnimations: true,
    animationDuration: 300,
    toastDuration: 3000,
    enableKeyboardShortcuts: true,
    maxHistoryItems: 50
  },

  // Logging Configuration
  logging: {
    enabled: true,
    level: 'info',  // debug, info, warn, error
    maxLogSize: 1000,
    enableConsole: true,
    enableStorage: true,
    enableRemote: false,
    remoteEndpoint: null
  },

  // Export/Import Configuration
  export: {
    defaultFormat: 'png',
    supportedFormats: ['png', 'jpeg', 'webp'],
    includeMetadata: true,
    metadataFormat: 'json',
    compressionLevel: 9
  },

  // API Configuration (for future backend integration)
  api: {
    baseURL: 'http://localhost:3000/api',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
    endpoints: {
      embed: '/watermark/embed',
      extract: '/watermark/extract',
      analyze: '/watermark/analyze',
      auth: '/auth/login',
      validate: '/auth/validate'
    }
  },

  // Feature Flags
  features: {
    enableAdvancedAlgorithms: true,
    enableBatchProcessing: true,
    enableRealTimePreview: true,
    enableHistoryTracking: true,
    enableExportImport: true,
    enableCloudSync: false,
    enableCollaboration: false,
    enableAPIMode: false
  }
};

// Freeze configuration to prevent modifications
Object.freeze(AppConfig);

// Export for ES6 modules
export { AppConfig };
export default AppConfig;
