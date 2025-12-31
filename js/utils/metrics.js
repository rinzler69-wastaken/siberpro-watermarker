/**
 * Quality Metrics Calculator
 * @module utils/metrics
 * @description Advanced image quality assessment metrics
 * @version 2.0.0
 */

class QualityMetrics {
  /**
   * Calculate PSNR (Peak Signal-to-Noise Ratio)
   * @param {Uint8ClampedArray} original - Original image data
   * @param {Uint8ClampedArray} modified - Modified image data
   * @returns {number} PSNR in dB
   */
  calculatePSNR(original, modified) {
    const mse = this.calculateMSE(original, modified);
    
    if (mse === 0) {
      return 100; // Infinite PSNR (identical images)
    }
    
    const maxPixelValue = 255;
    const psnr = 20 * Math.log10(maxPixelValue / Math.sqrt(mse));
    
    return psnr;
  }

  /**
   * Calculate MSE (Mean Squared Error)
   * @param {Uint8ClampedArray} original - Original image data
   * @param {Uint8ClampedArray} modified - Modified image data
   * @returns {number} MSE value
   */
  calculateMSE(original, modified) {
    if (original.length !== modified.length) {
      throw new Error('Image dimensions must match');
    }
    
    let sumSquaredError = 0;
    let pixelCount = 0;
    
    for (let i = 0; i < original.length; i += 4) {
      // Calculate for RGB channels only
      for (let j = 0; j < 3; j++) {
        const diff = original[i + j] - modified[i + j];
        sumSquaredError += diff * diff;
      }
      pixelCount++;
    }
    
    return sumSquaredError / (pixelCount * 3);
  }

  /**
   * Calculate SSIM (Structural Similarity Index)
   * @param {Uint8ClampedArray} original - Original image data
   * @param {Uint8ClampedArray} modified - Modified image data
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {number} SSIM value (0 to 1)
   */
  calculateSSIM(original, modified, width, height) {
    const windowSize = 11;
    const K1 = 0.01;
    const K2 = 0.03;
    const L = 255;
    const C1 = (K1 * L) ** 2;
    const C2 = (K2 * L) ** 2;
    
    let ssimSum = 0;
    let windowCount = 0;
    
    for (let y = 0; y <= height - windowSize; y += windowSize) {
      for (let x = 0; x <= width - windowSize; x += windowSize) {
        const window1 = this.extractWindow(original, x, y, width, windowSize);
        const window2 = this.extractWindow(modified, x, y, width, windowSize);
        
        const mean1 = this.calculateMean(window1);
        const mean2 = this.calculateMean(window2);
        const variance1 = this.calculateVariance(window1, mean1);
        const variance2 = this.calculateVariance(window2, mean2);
        const covariance = this.calculateCovariance(window1, window2, mean1, mean2);
        
        const numerator = (2 * mean1 * mean2 + C1) * (2 * covariance + C2);
        const denominator = (mean1 ** 2 + mean2 ** 2 + C1) * (variance1 + variance2 + C2);
        
        const ssim = numerator / denominator;
        ssimSum += ssim;
        windowCount++;
      }
    }
    
    return ssimSum / windowCount;
  }

  /**
   * Calculate Normalized Correlation (NC)
   * @param {Uint8ClampedArray} original - Original watermark
   * @param {Uint8ClampedArray} extracted - Extracted watermark
   * @returns {number} NC value (0 to 1)
   */
  calculateNC(original, extracted) {
    let numerator = 0;
    let denominator1 = 0;
    let denominator2 = 0;
    
    for (let i = 0; i < Math.min(original.length, extracted.length); i += 4) {
      const orig = original[i];
      const extr = extracted[i];
      
      numerator += orig * extr;
      denominator1 += orig * orig;
      denominator2 += extr * extr;
    }
    
    const nc = numerator / Math.sqrt(denominator1 * denominator2);
    return isNaN(nc) ? 0 : Math.max(0, Math.min(1, nc));
  }

  /**
   * Calculate Bit Error Rate (BER)
   * @param {Uint8ClampedArray} original - Original watermark bits
   * @param {Uint8ClampedArray} extracted - Extracted watermark bits
   * @returns {number} BER percentage
   */
  calculateBER(original, extracted) {
    let errorBits = 0;
    let totalBits = 0;
    
    for (let i = 0; i < Math.min(original.length, extracted.length); i++) {
      const origBits = original[i].toString(2).padStart(8, '0');
      const extrBits = extracted[i].toString(2).padStart(8, '0');
      
      for (let j = 0; j < 8; j++) {
        if (origBits[j] !== extrBits[j]) {
          errorBits++;
        }
        totalBits++;
      }
    }
    
    return (errorBits / totalBits) * 100;
  }

  /**
   * Calculate Image Fidelity (IF)
   * @param {Uint8ClampedArray} original - Original image
   * @param {Uint8ClampedArray} modified - Modified image
   * @returns {number} IF value
   */
  calculateIF(original, modified) {
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < original.length; i += 4) {
      for (let j = 0; j < 3; j++) {
        numerator += original[i + j] * modified[i + j];
        denominator += original[i + j] * original[i + j];
      }
    }
    
    return numerator / denominator;
  }

  /**
   * Calculate histogram difference
   * @param {Uint8ClampedArray} original - Original image
   * @param {Uint8ClampedArray} modified - Modified image
   * @returns {Object} Histogram comparison metrics
   */
  calculateHistogramDifference(original, modified) {
    const hist1 = this.computeHistogram(original);
    const hist2 = this.computeHistogram(modified);
    
    // Calculate Chi-square distance
    let chiSquare = 0;
    for (let i = 0; i < 256; i++) {
      if (hist1[i] + hist2[i] > 0) {
        chiSquare += Math.pow(hist1[i] - hist2[i], 2) / (hist1[i] + hist2[i]);
      }
    }
    
    // Calculate correlation
    const mean1 = this.calculateMean(hist1);
    const mean2 = this.calculateMean(hist2);
    let correlation = 0;
    let var1 = 0;
    let var2 = 0;
    
    for (let i = 0; i < 256; i++) {
      correlation += (hist1[i] - mean1) * (hist2[i] - mean2);
      var1 += Math.pow(hist1[i] - mean1, 2);
      var2 += Math.pow(hist2[i] - mean2, 2);
    }
    
    correlation /= Math.sqrt(var1 * var2);
    
    return {
      chiSquare: chiSquare,
      correlation: isNaN(correlation) ? 0 : correlation
    };
  }

  /**
   * Compute image histogram
   */
  computeHistogram(imageData) {
    const histogram = new Array(256).fill(0);
    
    for (let i = 0; i < imageData.length; i += 4) {
      const gray = Math.floor((imageData[i] + imageData[i + 1] + imageData[i + 2]) / 3);
      histogram[gray]++;
    }
    
    return histogram;
  }

  /**
   * Extract window from image
   */
  extractWindow(imageData, x, y, width, windowSize) {
    const window = [];
    
    for (let dy = 0; dy < windowSize; dy++) {
      for (let dx = 0; dx < windowSize; dx++) {
        const idx = ((y + dy) * width + (x + dx)) * 4;
        const gray = (imageData[idx] + imageData[idx + 1] + imageData[idx + 2]) / 3;
        window.push(gray);
      }
    }
    
    return window;
  }

  /**
   * Calculate mean of array
   */
  calculateMean(arr) {
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
  }

  /**
   * Calculate variance
   */
  calculateVariance(arr, mean) {
    const squaredDiffs = arr.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / arr.length;
  }

  /**
   * Calculate covariance
   */
  calculateCovariance(arr1, arr2, mean1, mean2) {
    let covariance = 0;
    for (let i = 0; i < arr1.length; i++) {
      covariance += (arr1[i] - mean1) * (arr2[i] - mean2);
    }
    return covariance / arr1.length;
  }

  /**
   * Calculate all metrics
   * @param {Uint8ClampedArray} original - Original image
   * @param {Uint8ClampedArray} modified - Modified image
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {Object} All quality metrics
   */
  calculateAllMetrics(original, modified, width, height) {
    const startTime = performance.now();
    
    const psnr = this.calculatePSNR(original, modified);
    const mse = this.calculateMSE(original, modified);
    const ssim = this.calculateSSIM(original, modified, width, height);
    const ifMetric = this.calculateIF(original, modified);
    const histogram = this.calculateHistogramDifference(original, modified);
    
    const endTime = performance.now();
    
    return {
      psnr: psnr.toFixed(2),
      mse: mse.toFixed(4),
      ssim: ssim.toFixed(4),
      if: ifMetric.toFixed(4),
      histogramChiSquare: histogram.chiSquare.toFixed(4),
      histogramCorrelation: histogram.correlation.toFixed(4),
      quality: this.getQualityLabel(psnr),
      processingTime: (endTime - startTime).toFixed(2)
    };
  }

  /**
   * Get quality label based on PSNR
   */
  getQualityLabel(psnr) {
    if (psnr >= 45) return 'Excellent';
    if (psnr >= 35) return 'Good';
    if (psnr >= 25) return 'Fair';
    return 'Poor';
  }

  /**
   * Calculate embedding capacity
   */
  calculateCapacity(width, height, bitsPerPixel, channels = 3) {
    const totalPixels = width * height;
    const totalBits = totalPixels * bitsPerPixel * channels;
    const totalBytes = totalBits / 8;
    
    return {
      bits: totalBits,
      bytes: totalBytes,
      kilobytes: (totalBytes / 1024).toFixed(2),
      megabytes: (totalBytes / (1024 * 1024)).toFixed(2)
    };
  }

  /**
   * Calculate robustness score
   */
  calculateRobustness(nc, ber, ssim) {
    // Weighted average of multiple metrics
    const weights = { nc: 0.4, ber: 0.3, ssim: 0.3 };
    const berScore = 100 - ber; // Invert BER (lower is better)
    const ssimScore = ssim * 100;
    const ncScore = nc * 100;
    
    const robustness = (ncScore * weights.nc + berScore * weights.ber + ssimScore * weights.ssim);
    
    return {
      score: robustness.toFixed(2),
      rating: this.getRobustnessRating(robustness)
    };
  }

  /**
   * Get robustness rating
   */
  getRobustnessRating(score) {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Moderate';
    return 'Poor';
  }
}

// Export for ES6 modules
export { QualityMetrics };
export default QualityMetrics;
