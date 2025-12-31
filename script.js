// ========================================
// AUTHENTICATION & SESSION MANAGEMENT
// ========================================
function checkLogin() {
  if (!localStorage.getItem("login")) {
    window.location.href = "login.html";
  }
  const username = localStorage.getItem("username") || "Admin";
  const userElement = document.getElementById("currentUser");
  if (userElement) {
    userElement.textContent = username;
  }
  loadStats();
}

function logout() {
  if (confirm("Apakah Anda yakin ingin logout?")) {
    localStorage.removeItem("login");
    localStorage.removeItem("username");
    window.location.href = "login.html";
  }
}

// ========================================
// GLOBAL VARIABLES
// ========================================
const DEFAULT_SIZE = 512;
let originalImage = null;
let watermarkImage = null;
let resultImage = null;
let extractedImage = null;

// Statistics
let stats = {
  totalProcessed: 0,
  totalEmbedded: 0,
  totalExtracted: 0,
  processTimes: []
};

// ========================================
// TAB MANAGEMENT
// ========================================
function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Remove active class from all buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show selected tab
  document.getElementById(tabName + 'Tab').classList.add('active');
  
  // Add active class to clicked button
  event.target.classList.add('active');
}

// ========================================
// IMAGE LOADING & DISPLAY
// ========================================
function loadImage(input, canvas, statsId, callback) {
  if (!input.files || !input.files[0]) return;
  
  const file = input.files[0];
  const fileInfo = document.getElementById(statsId.replace('Stats', 'FileInfo'));
  
  if (fileInfo) {
    fileInfo.innerHTML = `
      <i class="fas fa-check-circle"></i> 
      <strong>${file.name}</strong> - ${(file.size / 1024).toFixed(2)} KB
    `;
    fileInfo.style.display = 'block';
  }
  
  const ctx = canvas.getContext("2d");
  const img = new Image();
  
  img.onload = () => {
    // Set canvas size
    const maxSize = DEFAULT_SIZE;
    let width = img.width;
    let height = img.height;
    
    // Maintain aspect ratio
    if (width > height) {
      if (width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      }
    } else {
      if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }
    }
    
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    
    // Display stats
    if (statsId) {
      displayImageStats(canvas, statsId);
    }
    
    if (callback) callback(img);
  };
  
  img.src = URL.createObjectURL(file);
}

function displayImageStats(canvas, statsId) {
  const statsElement = document.getElementById(statsId);
  if (!statsElement) return;
  
  const ctx = canvas.getContext("2d");
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // Calculate average RGB
  let totalR = 0, totalG = 0, totalB = 0;
  for (let i = 0; i < imageData.data.length; i += 4) {
    totalR += imageData.data[i];
    totalG += imageData.data[i + 1];
    totalB += imageData.data[i + 2];
  }
  
  const pixelCount = imageData.data.length / 4;
  const avgR = Math.round(totalR / pixelCount);
  const avgG = Math.round(totalG / pixelCount);
  const avgB = Math.round(totalB / pixelCount);
  
  statsElement.innerHTML = `
    <div class="stat-item"><i class="fas fa-ruler-combined"></i> ${canvas.width} x ${canvas.height} px</div>
    <div class="stat-item"><i class="fas fa-palette"></i> RGB(${avgR}, ${avgG}, ${avgB})</div>
    <div class="stat-item"><i class="fas fa-database"></i> ${pixelCount.toLocaleString()} pixels</div>
  `;
}

// Event Listeners for File Inputs
document.addEventListener('DOMContentLoaded', () => {
  const originalInput = document.getElementById('originalInput');
  const watermarkInput = document.getElementById('watermarkInput');
  const extractInput = document.getElementById('extractInput');
  const strengthSlider = document.getElementById('strength');
  const strengthValue = document.getElementById('strengthValue');
  
  if (originalInput) {
    originalInput.onchange = e => {
      loadImage(e.target, originalCanvas, 'originalStats', (img) => {
        originalImage = img;
      });
    };
  }
  
  if (watermarkInput) {
    watermarkInput.onchange = e => {
      loadImage(e.target, watermarkCanvas, 'watermarkStats', (img) => {
        watermarkImage = img;
      });
    };
  }
  
  if (extractInput) {
    extractInput.onchange = e => {
      loadImage(e.target, extractCanvas, 'extractFileInfo', (img) => {
        extractedImage = img;
      });
    };
  }
  
  if (strengthSlider && strengthValue) {
    strengthSlider.oninput = () => {
      strengthValue.textContent = strengthSlider.value;
    };
  }
});

// ========================================
// LSB WATERMARK EMBEDDING (Advanced)
// ========================================
function embedWatermark() {
  const startTime = performance.now();
  
  // Validation
  if (!originalCanvas.width || !watermarkCanvas.width) {
    alert("Harap upload gambar asli dan watermark terlebih dahulu!");
    return;
  }
  
  const oCtx = originalCanvas.getContext("2d");
  const wCtx = watermarkCanvas.getContext("2d");
  const rCtx = resultCanvas.getContext("2d");
  
  // Get settings
  const embedMode = document.getElementById('embedMode').value;
  const colorChannel = document.getElementById('colorChannel').value;
  const strength = parseInt(document.getElementById('strength').value);
  const password = document.getElementById('embedPassword').value;
  
  // Set result canvas size
  resultCanvas.width = originalCanvas.width;
  resultCanvas.height = originalCanvas.height;
  
  // Get image data
  const oImg = oCtx.getImageData(0, 0, originalCanvas.width, originalCanvas.height);
  const wImg = wCtx.getImageData(0, 0, watermarkCanvas.width, watermarkCanvas.height);
  
  // Resize watermark if necessary
  const resizedWatermark = resizeWatermark(wImg, originalCanvas.width, originalCanvas.height);
  
  // Encrypt watermark if password provided
  let watermarkData = resizedWatermark.data;
  if (password) {
    watermarkData = encryptWatermark(watermarkData, password);
  }
  
  // Embed watermark based on mode
  let bitsPerPixel = 1;
  if (embedMode === 'lsb2') bitsPerPixel = 2;
  if (embedMode === 'lsb3') bitsPerPixel = 3;
  
  const resultData = embedLSB(oImg.data, watermarkData, bitsPerPixel, colorChannel, strength);
  
  // Create result image
  const resultImageData = new ImageData(resultData, originalCanvas.width, originalCanvas.height);
  rCtx.putImageData(resultImageData, 0, 0);
  
  // Calculate metrics
  const psnr = calculatePSNR(oImg.data, resultData);
  const mse = calculateMSE(oImg.data, resultData);
  const capacity = calculateCapacity(originalCanvas.width, originalCanvas.height, bitsPerPixel);
  const distortion = calculateDistortion(oImg.data, resultData);
  
  // Display metrics
  document.getElementById('psnrValue').textContent = psnr.toFixed(2) + ' dB';
  document.getElementById('mseValue').textContent = mse.toFixed(4);
  document.getElementById('capacityValue').textContent = capacity;
  document.getElementById('distortionValue').textContent = distortion.toFixed(2) + '%';
  
  // Show download button
  document.getElementById('downloadBtn').style.display = 'block';
  displayImageStats(resultCanvas, 'resultStats');
  
  // Update statistics
  const endTime = performance.now();
  const processTime = ((endTime - startTime) / 1000).toFixed(2);
  updateStats('embed', processTime);
  
  alert(`✓ Watermark berhasil di-embed!\nPSNR: ${psnr.toFixed(2)} dB\nWaktu: ${processTime}s`);
}

function embedLSB(originalData, watermarkData, bits, channel, strength) {
  const result = new Uint8ClampedArray(originalData);
  const mask = (1 << bits) - 1; // Create bit mask
  const clearMask = ~mask; // Mask to clear LSBs
  
  let wmIndex = 0;
  const wmLength = watermarkData.length;
  
  for (let i = 0; i < result.length; i += 4) {
    if (wmIndex >= wmLength) break;
    
    // Get watermark bit(s)
    const wmPixel = watermarkData[wmIndex];
    const wmBits = (wmPixel >> (8 - bits)) & mask;
    
    // Embed in selected channel(s)
    if (channel === 'rgb' || channel === 'r') {
      result[i] = (result[i] & clearMask) | wmBits;
    }
    if (channel === 'rgb' || channel === 'g') {
      result[i + 1] = (result[i + 1] & clearMask) | wmBits;
    }
    if (channel === 'rgb' || channel === 'b') {
      result[i + 2] = (result[i + 2] & clearMask) | wmBits;
    }
    
    wmIndex++;
  }
  
  return result;
}

function resizeWatermark(watermarkImageData, targetWidth, targetHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  
  // Create temporary canvas for watermark
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = watermarkImageData.width;
  tempCanvas.height = watermarkImageData.height;
  const tempCtx = tempCanvas.getContext('2d');
  tempCtx.putImageData(watermarkImageData, 0, 0);
  
  // Resize
  ctx.drawImage(tempCanvas, 0, 0, targetWidth, targetHeight);
  
  return ctx.getImageData(0, 0, targetWidth, targetHeight);
}

// ========================================
// LSB WATERMARK EXTRACTION (Advanced)
// ========================================
function extractWatermark() {
  const startTime = performance.now();
  
  if (!extractCanvas.width) {
    alert("Harap upload gambar watermarked terlebih dahulu!");
    return;
  }
  
  const eCtx = extractCanvas.getContext("2d");
  const ewCtx = extractedWatermarkCanvas.getContext("2d");
  
  // Get settings
  const extractMode = document.getElementById('extractMode').value;
  const extractChannel = document.getElementById('extractChannel').value;
  const password = document.getElementById('extractPassword').value;
  
  // Set extracted watermark canvas size
  extractedWatermarkCanvas.width = extractCanvas.width;
  extractedWatermarkCanvas.height = extractCanvas.height;
  
  // Get image data
  const img = eCtx.getImageData(0, 0, extractCanvas.width, extractCanvas.height);
  
  // Extract watermark based on mode
  let bitsPerPixel = 1;
  if (extractMode === 'lsb2') bitsPerPixel = 2;
  if (extractMode === 'lsb3') bitsPerPixel = 3;
  
  const extractedData = extractLSB(img.data, bitsPerPixel, extractChannel);
  
  // Decrypt if password provided
  let finalData = extractedData;
  if (password) {
    finalData = decryptWatermark(extractedData, password);
  }
  
  // Create extracted watermark image
  const extractedImageData = new ImageData(finalData, extractCanvas.width, extractCanvas.height);
  ewCtx.putImageData(extractedImageData, 0, 0);
  
  // Show download button
  document.getElementById('downloadExtractedBtn').style.display = 'block';
  
  // Update statistics
  const endTime = performance.now();
  const processTime = ((endTime - startTime) / 1000).toFixed(2);
  updateStats('extract', processTime);
  
  alert(`✓ Watermark berhasil di-extract!\nWaktu: ${processTime}s`);
}

function extractLSB(imageData, bits, channel) {
  const result = new Uint8ClampedArray(imageData.length);
  const mask = (1 << bits) - 1;
  
  for (let i = 0; i < imageData.length; i += 4) {
    let extractedBits = 0;
    
    // Extract from selected channel(s)
    if (channel === 'rgb' || channel === 'r') {
      extractedBits = imageData[i] & mask;
    } else if (channel === 'g') {
      extractedBits = imageData[i + 1] & mask;
    } else if (channel === 'b') {
      extractedBits = imageData[i + 2] & mask;
    }
    
    // Scale to 0-255 range for visibility
    const scaledValue = (extractedBits / mask) * 255;
    
    result[i] = scaledValue;
    result[i + 1] = scaledValue;
    result[i + 2] = scaledValue;
    result[i + 3] = 255; // Alpha
  }
  
  return result;
}

// ========================================
// ENCRYPTION/DECRYPTION (Simple XOR)
// ========================================
function encryptWatermark(data, password) {
  const encrypted = new Uint8ClampedArray(data.length);
  const key = simpleHash(password);
  
  for (let i = 0; i < data.length; i++) {
    encrypted[i] = data[i] ^ key[i % key.length];
  }
  
  return encrypted;
}

function decryptWatermark(data, password) {
  // XOR encryption is symmetric
  return encryptWatermark(data, password);
}

function simpleHash(str) {
  const hash = [];
  for (let i = 0; i < str.length; i++) {
    hash.push(str.charCodeAt(i));
  }
  return hash;
}

// ========================================
// QUALITY METRICS
// ========================================
function calculatePSNR(original, modified) {
  const mse = calculateMSE(original, modified);
  if (mse === 0) return 100;
  
  const maxPixelValue = 255;
  const psnr = 20 * Math.log10(maxPixelValue / Math.sqrt(mse));
  
  return psnr;
}

function calculateMSE(original, modified) {
  let sum = 0;
  const pixelCount = original.length / 4;
  
  for (let i = 0; i < original.length; i += 4) {
    sum += Math.pow(original[i] - modified[i], 2);
    sum += Math.pow(original[i + 1] - modified[i + 1], 2);
    sum += Math.pow(original[i + 2] - modified[i + 2], 2);
  }
  
  return sum / (pixelCount * 3);
}

function calculateCapacity(width, height, bits) {
  const totalPixels = width * height;
  const totalBits = totalPixels * bits * 3; // RGB channels
  const totalBytes = totalBits / 8;
  
  return `${(totalBytes / 1024).toFixed(2)} KB`;
}

function calculateDistortion(original, modified) {
  let totalDiff = 0;
  
  for (let i = 0; i < original.length; i += 4) {
    totalDiff += Math.abs(original[i] - modified[i]);
    totalDiff += Math.abs(original[i + 1] - modified[i + 1]);
    totalDiff += Math.abs(original[i + 2] - modified[i + 2]);
  }
  
  const avgDiff = totalDiff / original.length;
  const percentage = (avgDiff / 255) * 100;
  
  return percentage;
}

// ========================================
// DOWNLOAD FUNCTIONALITY
// ========================================
function downloadImage(type) {
  let canvas;
  let filename;
  
  if (type === 'result') {
    canvas = resultCanvas;
    filename = 'watermarked_image.png';
  } else if (type === 'extracted') {
    canvas = extractedWatermarkCanvas;
    filename = 'extracted_watermark.png';
  }
  
  if (!canvas || !canvas.width) {
    alert("Tidak ada gambar untuk di-download!");
    return;
  }
  
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
}

// ========================================
// CLEAR FUNCTIONALITY
// ========================================
function clearAll() {
  if (!confirm("Hapus semua gambar dan reset?")) return;
  
  // Clear canvases
  const canvases = [originalCanvas, watermarkCanvas, resultCanvas];
  canvases.forEach(canvas => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = 0;
    canvas.height = 0;
  });
  
  // Clear file inputs
  document.getElementById('originalInput').value = '';
  document.getElementById('watermarkInput').value = '';
  
  // Clear stats
  document.getElementById('originalStats').innerHTML = '';
  document.getElementById('watermarkStats').innerHTML = '';
  document.getElementById('resultStats').innerHTML = '';
  document.getElementById('originalFileInfo').style.display = 'none';
  document.getElementById('watermarkFileInfo').style.display = 'none';
  
  // Hide download button
  document.getElementById('downloadBtn').style.display = 'none';
  
  // Reset metrics
  document.getElementById('psnrValue').textContent = '-';
  document.getElementById('mseValue').textContent = '-';
  document.getElementById('capacityValue').textContent = '-';
  document.getElementById('distortionValue').textContent = '-';
}

// ========================================
// STATISTICS MANAGEMENT
// ========================================
function updateStats(type, processTime) {
  stats.totalProcessed++;
  stats.processTimes.push(parseFloat(processTime));
  
  if (type === 'embed') {
    stats.totalEmbedded++;
  } else if (type === 'extract') {
    stats.totalExtracted++;
  }
  
  saveStats();
  loadStats();
}

function saveStats() {
  localStorage.setItem('watermarkStats', JSON.stringify(stats));
}

function loadStats() {
  const savedStats = localStorage.getItem('watermarkStats');
  if (savedStats) {
    stats = JSON.parse(savedStats);
  }
  
  // Update UI
  const totalProcessedEl = document.getElementById('totalProcessed');
  const totalEmbeddedEl = document.getElementById('totalEmbedded');
  const totalExtractedEl = document.getElementById('totalExtracted');
  const avgProcessTimeEl = document.getElementById('avgProcessTime');
  
  if (totalProcessedEl) totalProcessedEl.textContent = stats.totalProcessed;
  if (totalEmbeddedEl) totalEmbeddedEl.textContent = stats.totalEmbedded;
  if (totalExtractedEl) totalExtractedEl.textContent = stats.totalExtracted;
  
  if (avgProcessTimeEl && stats.processTimes.length > 0) {
    const avg = stats.processTimes.reduce((a, b) => a + b, 0) / stats.processTimes.length;
    avgProcessTimeEl.textContent = avg.toFixed(2) + 's';
  }
}
