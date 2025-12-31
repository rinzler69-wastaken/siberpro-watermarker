/**
 * UI Controller - Handles UI interactions and bridges UI with WatermarkEngine
 * @module UIController
 * @author SIBER Security Team
 * @license MIT
 */

import { WatermarkEngine } from '../core/watermark-engine.js';
import { Logger } from '../services/logger.js';
import AppConfig from '../../config/config.js';
import { CONSTANTS } from '../../config/constants.js';

class UIController {
    constructor() {
        this.engine = new WatermarkEngine();
        this.logger = new Logger('UIController');
        this.previewCanvases = {};
        this.processingState = {
            isProcessing: false,
            progress: 0
        };
        
        this.initializeEventListeners();
        this.loadSavedState();
    }

    /**
     * Initialize all event listeners
     */
    initializeEventListeners() {
        // File upload handlers
        const coverImageInput = document.getElementById('coverImage');
        const watermarkImageInput = document.getElementById('watermarkImage');
        const stegoImageInput = document.getElementById('stegoImage');

        if (coverImageInput) {
            coverImageInput.addEventListener('change', (e) => this.handleCoverImageUpload(e));
        }

        if (watermarkImageInput) {
            watermarkImageInput.addEventListener('change', (e) => this.handleWatermarkImageUpload(e));
        }

        if (stegoImageInput) {
            stegoImageInput.addEventListener('change', (e) => this.handleStegoImageUpload(e));
        }

        // Action buttons
        const embedBtn = document.getElementById('embedBtn');
        const extractBtn = document.getElementById('extractBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const clearBtn = document.getElementById('clearBtn');

        if (embedBtn) {
            embedBtn.addEventListener('click', () => this.handleEmbed());
        }

        if (extractBtn) {
            extractBtn.addEventListener('click', () => this.handleExtract());
        }

        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => this.handleDownload());
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.handleClear());
        }

        // Settings handlers
        const algorithmSelect = document.getElementById('algorithmSelect');
        const patternSelect = document.getElementById('patternSelect');
        const channelSelect = document.getElementById('channelSelect');

        if (algorithmSelect) {
            algorithmSelect.addEventListener('change', (e) => this.handleAlgorithmChange(e));
        }

        if (patternSelect) {
            patternSelect.addEventListener('change', (e) => this.handlePatternChange(e));
        }

        if (channelSelect) {
            channelSelect.addEventListener('change', (e) => this.handleChannelChange(e));
        }

        // Encryption toggle
        const encryptionToggle = document.getElementById('enableEncryption');
        const passwordInput = document.getElementById('password');

        if (encryptionToggle) {
            encryptionToggle.addEventListener('change', (e) => {
                if (passwordInput) {
                    passwordInput.disabled = !e.target.checked;
                    passwordInput.required = e.target.checked;
                }
            });
        }

        // Drag and drop
        this.initializeDragAndDrop();

        // Keyboard shortcuts
        this.initializeKeyboardShortcuts();

        this.logger.info('Event listeners initialized');
    }

    /**
     * Initialize drag and drop functionality
     */
    initializeDragAndDrop() {
        const dropZones = document.querySelectorAll('.drop-zone');

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                zone.classList.add('drag-over');
            });

            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });

            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                zone.classList.remove('drag-over');

                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    const file = files[0];
                    const zoneType = zone.dataset.type;

                    if (zoneType === 'cover') {
                        this.handleCoverImageFile(file);
                    } else if (zoneType === 'watermark') {
                        this.handleWatermarkImageFile(file);
                    } else if (zoneType === 'stego') {
                        this.handleStegoImageFile(file);
                    }
                }
            });
        });
    }

    /**
     * Initialize keyboard shortcuts
     */
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+E: Embed
            if (e.ctrlKey && e.key === 'e') {
                e.preventDefault();
                this.handleEmbed();
            }
            // Ctrl+X: Extract
            else if (e.ctrlKey && e.key === 'x') {
                e.preventDefault();
                this.handleExtract();
            }
            // Ctrl+S: Download
            else if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.handleDownload();
            }
            // Ctrl+R: Clear
            else if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.handleClear();
            }
        });
    }

    /**
     * Handle cover image upload
     */
    async handleCoverImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            await this.handleCoverImageFile(file);
        }
    }

    /**
     * Handle cover image file
     */
    async handleCoverImageFile(file) {
        try {
            this.showLoading('Loading cover image...');

            const result = await this.engine.loadCoverImage(file);
            
            if (result.success) {
                this.displayImage('coverPreview', result.canvas);
                this.updateImageInfo('coverInfo', result.metadata);
                this.showSuccess('Cover image loaded successfully');
                this.logger.info('Cover image loaded', result.metadata);
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError('Failed to load cover image: ' + error.message);
            this.logger.error('Cover image load error', error);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Handle watermark image upload
     */
    async handleWatermarkImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            await this.handleWatermarkImageFile(file);
        }
    }

    /**
     * Handle watermark image file
     */
    async handleWatermarkImageFile(file) {
        try {
            this.showLoading('Loading watermark image...');

            const result = await this.engine.loadWatermarkImage(file);
            
            if (result.success) {
                this.displayImage('watermarkPreview', result.canvas);
                this.updateImageInfo('watermarkInfo', result.metadata);
                this.showSuccess('Watermark image loaded successfully');
                this.logger.info('Watermark image loaded', result.metadata);
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError('Failed to load watermark image: ' + error.message);
            this.logger.error('Watermark image load error', error);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Handle stego image upload
     */
    async handleStegoImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            await this.handleStegoImageFile(file);
        }
    }

    /**
     * Handle stego image file
     */
    async handleStegoImageFile(file) {
        try {
            this.showLoading('Loading stego image...');

            const result = await this.engine.loadCoverImage(file);
            
            if (result.success) {
                this.displayImage('stegoPreview', result.canvas);
                this.updateImageInfo('stegoInfo', result.metadata);
                this.showSuccess('Stego image loaded successfully');
                this.logger.info('Stego image loaded', result.metadata);
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError('Failed to load stego image: ' + error.message);
            this.logger.error('Stego image load error', error);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Handle embed action
     */
    async handleEmbed() {
        if (this.processingState.isProcessing) {
            this.showWarning('Processing already in progress');
            return;
        }

        try {
            this.processingState.isProcessing = true;
            this.showLoading('Embedding watermark...');
            
            // Get settings
            const settings = this.getEmbedSettings();
            
            // Validate
            if (!this.validateEmbedSettings(settings)) {
                return;
            }

            // Start timer
            const startTime = performance.now();

            // Embed watermark
            const result = await this.engine.embed(settings);

            const duration = performance.now() - startTime;

            if (result.success) {
                // Display result
                this.displayImage('resultPreview', result.canvas);
                this.updateImageInfo('resultInfo', result.metadata);
                
                // Display metrics
                this.displayMetrics(result.metrics, duration);
                
                // Enable download
                this.enableDownload(result.canvas);

                this.showSuccess(`Watermark embedded successfully in ${duration.toFixed(2)}ms`);
                this.logger.info('Watermark embedded', { settings, metrics: result.metrics, duration });
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError('Embedding failed: ' + error.message);
            this.logger.error('Embedding error', error);
        } finally {
            this.processingState.isProcessing = false;
            this.hideLoading();
        }
    }

    /**
     * Handle extract action
     */
    async handleExtract() {
        if (this.processingState.isProcessing) {
            this.showWarning('Processing already in progress');
            return;
        }

        try {
            this.processingState.isProcessing = true;
            this.showLoading('Extracting watermark...');
            
            // Get settings
            const settings = this.getExtractSettings();
            
            // Validate
            if (!this.validateExtractSettings(settings)) {
                return;
            }

            // Start timer
            const startTime = performance.now();

            // Extract watermark
            const result = await this.engine.extract(settings);

            const duration = performance.now() - startTime;

            if (result.success) {
                // Display result
                this.displayImage('extractedPreview', result.canvas);
                this.updateImageInfo('extractedInfo', result.metadata);
                
                // Display metrics
                if (result.metrics) {
                    this.displayMetrics(result.metrics, duration);
                }

                this.showSuccess(`Watermark extracted successfully in ${duration.toFixed(2)}ms`);
                this.logger.info('Watermark extracted', { settings, duration });
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError('Extraction failed: ' + error.message);
            this.logger.error('Extraction error', error);
        } finally {
            this.processingState.isProcessing = false;
            this.hideLoading();
        }
    }

    /**
     * Handle download action
     */
    async handleDownload() {
        try {
            const format = document.getElementById('downloadFormat')?.value || 'png';
            const quality = parseFloat(document.getElementById('downloadQuality')?.value || '0.95');

            const blob = await this.engine.exportStegoImage(format, quality);
            
            if (blob) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `watermarked_${Date.now()}.${format}`;
                a.click();
                URL.revokeObjectURL(url);

                this.showSuccess('Image downloaded successfully');
                this.logger.info('Image downloaded', { format, quality });
            } else {
                this.showError('No image to download');
            }
        } catch (error) {
            this.showError('Download failed: ' + error.message);
            this.logger.error('Download error', error);
        }
    }

    /**
     * Handle clear action
     */
    handleClear() {
        if (confirm('Are you sure you want to clear all images and results?')) {
            // Clear engine
            this.engine = new WatermarkEngine();

            // Clear previews
            const previews = ['coverPreview', 'watermarkPreview', 'stegoPreview', 'resultPreview', 'extractedPreview'];
            previews.forEach(id => {
                const canvas = document.getElementById(id);
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                }
            });

            // Clear info
            const infos = ['coverInfo', 'watermarkInfo', 'stegoInfo', 'resultInfo', 'extractedInfo'];
            infos.forEach(id => {
                const elem = document.getElementById(id);
                if (elem) {
                    elem.innerHTML = '';
                }
            });

            // Clear metrics
            const metricsElem = document.getElementById('metrics');
            if (metricsElem) {
                metricsElem.innerHTML = '';
            }

            // Reset file inputs
            const inputs = ['coverImage', 'watermarkImage', 'stegoImage'];
            inputs.forEach(id => {
                const input = document.getElementById(id);
                if (input) {
                    input.value = '';
                }
            });

            this.showSuccess('All data cleared');
            this.logger.info('Data cleared');
        }
    }

    /**
     * Get embed settings from UI
     */
    getEmbedSettings() {
        return {
            algorithm: document.getElementById('algorithmSelect')?.value || CONSTANTS.ALGORITHMS.LSB,
            pattern: document.getElementById('patternSelect')?.value || 'sequential',
            channel: document.getElementById('channelSelect')?.value || CONSTANTS.CHANNELS.RGB,
            enableEncryption: document.getElementById('enableEncryption')?.checked || false,
            password: document.getElementById('password')?.value || '',
            bits: parseInt(document.getElementById('bitsPerPixel')?.value || '1'),
            strength: parseFloat(document.getElementById('strength')?.value || '0.1')
        };
    }

    /**
     * Get extract settings from UI
     */
    getExtractSettings() {
        return {
            algorithm: document.getElementById('algorithmSelect')?.value || CONSTANTS.ALGORITHMS.LSB,
            pattern: document.getElementById('patternSelect')?.value || 'sequential',
            channel: document.getElementById('channelSelect')?.value || CONSTANTS.CHANNELS.RGB,
            enableEncryption: document.getElementById('enableEncryption')?.checked || false,
            password: document.getElementById('password')?.value || '',
            bits: parseInt(document.getElementById('bitsPerPixel')?.value || '1')
        };
    }

    /**
     * Validate embed settings
     */
    validateEmbedSettings(settings) {
        if (!this.engine.coverImage) {
            this.showError('Please upload a cover image');
            return false;
        }

        if (!this.engine.watermarkImage) {
            this.showError('Please upload a watermark image');
            return false;
        }

        if (settings.enableEncryption && !settings.password) {
            this.showError('Please enter a password for encryption');
            return false;
        }

        return true;
    }

    /**
     * Validate extract settings
     */
    validateExtractSettings(settings) {
        if (!this.engine.coverImage) {
            this.showError('Please upload a stego image');
            return false;
        }

        if (settings.enableEncryption && !settings.password) {
            this.showError('Please enter the password used for encryption');
            return false;
        }

        return true;
    }

    /**
     * Display image on canvas
     */
    displayImage(canvasId, sourceCanvas) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        canvas.width = sourceCanvas.width;
        canvas.height = sourceCanvas.height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(sourceCanvas, 0, 0);

        this.previewCanvases[canvasId] = canvas;
    }

    /**
     * Update image info display
     */
    updateImageInfo(infoId, metadata) {
        const elem = document.getElementById(infoId);
        if (!elem) return;

        elem.innerHTML = `
            <div class="info-item">
                <span class="info-label">Dimensions:</span>
                <span class="info-value">${metadata.width} × ${metadata.height}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Size:</span>
                <span class="info-value">${this.formatBytes(metadata.size)}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Type:</span>
                <span class="info-value">${metadata.type || 'image/png'}</span>
            </div>
            ${metadata.capacity ? `
            <div class="info-item">
                <span class="info-label">Capacity:</span>
                <span class="info-value">${this.formatBytes(metadata.capacity)}</span>
            </div>
            ` : ''}
        `;
    }

    /**
     * Display quality metrics
     */
    displayMetrics(metrics, duration) {
        const elem = document.getElementById('metrics');
        if (!elem) return;

        elem.innerHTML = `
            <h3>Quality Metrics</h3>
            <div class="metrics-grid">
                <div class="metric-item">
                    <span class="metric-label">PSNR:</span>
                    <span class="metric-value ${this.getMetricClass('psnr', metrics.psnr)}">${metrics.psnr.toFixed(2)} dB</span>
                </div>
                <div class="metric-item">
                    <span class="metric-label">MSE:</span>
                    <span class="metric-value">${metrics.mse.toFixed(4)}</span>
                </div>
                ${metrics.ssim !== undefined ? `
                <div class="metric-item">
                    <span class="metric-label">SSIM:</span>
                    <span class="metric-value ${this.getMetricClass('ssim', metrics.ssim)}">${metrics.ssim.toFixed(4)}</span>
                </div>
                ` : ''}
                ${metrics.nc !== undefined ? `
                <div class="metric-item">
                    <span class="metric-label">NC:</span>
                    <span class="metric-value ${this.getMetricClass('nc', metrics.nc)}">${metrics.nc.toFixed(4)}</span>
                </div>
                ` : ''}
                ${metrics.ber !== undefined ? `
                <div class="metric-item">
                    <span class="metric-label">BER:</span>
                    <span class="metric-value ${this.getMetricClass('ber', metrics.ber)}">${(metrics.ber * 100).toFixed(2)}%</span>
                </div>
                ` : ''}
                <div class="metric-item">
                    <span class="metric-label">Processing Time:</span>
                    <span class="metric-value">${duration.toFixed(2)} ms</span>
                </div>
            </div>
        `;
    }

    /**
     * Get metric class for color coding
     */
    getMetricClass(metric, value) {
        switch (metric) {
            case 'psnr':
                if (value >= 40) return 'metric-excellent';
                if (value >= 30) return 'metric-good';
                if (value >= 20) return 'metric-fair';
                return 'metric-poor';
            case 'ssim':
            case 'nc':
                if (value >= 0.95) return 'metric-excellent';
                if (value >= 0.85) return 'metric-good';
                if (value >= 0.70) return 'metric-fair';
                return 'metric-poor';
            case 'ber':
                if (value <= 0.01) return 'metric-excellent';
                if (value <= 0.05) return 'metric-good';
                if (value <= 0.10) return 'metric-fair';
                return 'metric-poor';
            default:
                return '';
        }
    }

    /**
     * Enable download button
     */
    enableDownload(canvas) {
        const downloadBtn = document.getElementById('downloadBtn');
        if (downloadBtn) {
            downloadBtn.disabled = false;
        }
    }

    /**
     * Handle algorithm change
     */
    handleAlgorithmChange(event) {
        const algorithm = event.target.value;
        this.logger.info('Algorithm changed', { algorithm });
        
        // Update UI based on algorithm
        this.updateAlgorithmSettings(algorithm);
    }

    /**
     * Handle pattern change
     */
    handlePatternChange(event) {
        const pattern = event.target.value;
        this.logger.info('Pattern changed', { pattern });
    }

    /**
     * Handle channel change
     */
    handleChannelChange(event) {
        const channel = event.target.value;
        this.logger.info('Channel changed', { channel });
    }

    /**
     * Update algorithm-specific settings
     */
    updateAlgorithmSettings(algorithm) {
        const patternSelect = document.getElementById('patternSelect');
        const strengthInput = document.getElementById('strength');

        if (algorithm === CONSTANTS.ALGORITHMS.LSB) {
            if (patternSelect) patternSelect.disabled = false;
            if (strengthInput) strengthInput.disabled = true;
        } else if (algorithm === CONSTANTS.ALGORITHMS.DCT) {
            if (patternSelect) patternSelect.disabled = true;
            if (strengthInput) strengthInput.disabled = false;
        }
    }

    /**
     * Show loading state
     */
    showLoading(message) {
        const loader = document.getElementById('loader');
        const loaderText = document.getElementById('loaderText');
        
        if (loader) {
            loader.style.display = 'flex';
        }
        
        if (loaderText) {
            loaderText.textContent = message;
        }
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    /**
     * Show error message
     */
    showError(message) {
        this.showNotification(message, 'error');
    }

    /**
     * Show warning message
     */
    showWarning(message) {
        this.showNotification(message, 'warning');
    }

    /**
     * Show notification
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    /**
     * Format bytes to human readable
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Load saved state from storage
     */
    loadSavedState() {
        try {
            const savedSettings = localStorage.getItem('watermark_settings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                
                // Restore settings
                if (settings.algorithm) {
                    const algorithmSelect = document.getElementById('algorithmSelect');
                    if (algorithmSelect) algorithmSelect.value = settings.algorithm;
                }
                
                if (settings.pattern) {
                    const patternSelect = document.getElementById('patternSelect');
                    if (patternSelect) patternSelect.value = settings.pattern;
                }
                
                if (settings.channel) {
                    const channelSelect = document.getElementById('channelSelect');
                    if (channelSelect) channelSelect.value = settings.channel;
                }

                this.logger.info('Settings loaded from storage');
            }
        } catch (error) {
            this.logger.error('Failed to load saved state', error);
        }
    }

    /**
     * Save current state to storage
     */
    saveState() {
        try {
            const settings = this.getEmbedSettings();
            delete settings.password; // Don't save password
            
            localStorage.setItem('watermark_settings', JSON.stringify(settings));
            this.logger.info('Settings saved to storage');
        } catch (error) {
            this.logger.error('Failed to save state', error);
        }
    }
}

// Initialize controller when DOM is ready
let uiController;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        uiController = new UIController();
    });
} else {
    uiController = new UIController();
}

export default UIController;
