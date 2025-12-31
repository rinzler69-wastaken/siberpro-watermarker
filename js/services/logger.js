/**
 * Logger Service
 * @module services/logger
 * @description Professional logging with multiple levels and persistence
 * @version 2.0.0
 */

class Logger {
  constructor(config = {}) {
    this.level = config.level || 'info'; // debug, info, warn, error
    this.enableConsole = config.enableConsole !== false;
    this.enableStorage = config.enableStorage !== false;
    this.maxLogs = config.maxLogs || 1000;
    this.storageKey = 'app_logs';
    
    this.levels = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3
    };
    
    this.logs = this.loadLogs();
  }

  /**
   * Debug level log
   */
  debug(message, data = {}) {
    this.log('debug', message, data);
  }

  /**
   * Info level log
   */
  info(message, data = {}) {
    this.log('info', message, data);
  }

  /**
   * Warning level log
   */
  warn(message, data = {}) {
    this.log('warn', message, data);
  }

  /**
   * Error level log
   */
  error(message, error = null, data = {}) {
    const errorData = error ? {
      message: error.message,
      stack: error.stack,
      ...data
    } : data;
    
    this.log('error', message, errorData);
  }

  /**
   * Generic log method
   */
  log(level, message, data = {}) {
    if (this.levels[level] < this.levels[this.level]) {
      return; // Skip if below threshold
    }
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      message: message,
      data: data,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    // Console output
    if (this.enableConsole) {
      const style = this.getConsoleStyle(level);
      console.log(
        `%c[${logEntry.level}] ${logEntry.timestamp}%c ${message}`,
        style,
        'color: inherit'
      );
      if (Object.keys(data).length > 0) {
        console.log(data);
      }
    }
    
    // Store log
    if (this.enableStorage) {
      this.logs.push(logEntry);
      
      // Limit log size
      if (this.logs.length > this.maxLogs) {
        this.logs.shift();
      }
      
      this.saveLogs();
    }
  }

  /**
   * Get console styling
   */
  getConsoleStyle(level) {
    const styles = {
      debug: 'color: #64748b; font-weight: bold',
      info: 'color: #3b82f6; font-weight: bold',
      warn: 'color: #f59e0b; font-weight: bold',
      error: 'color: #ef4444; font-weight: bold'
    };
    return styles[level] || styles.info;
  }

  /**
   * Save logs to storage
   */
  saveLogs() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.logs));
    } catch (error) {
      console.error('Failed to save logs:', error);
    }
  }

  /**
   * Load logs from storage
   */
  loadLogs() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load logs:', error);
      return [];
    }
  }

  /**
   * Get all logs
   */
  getLogs(filter = {}) {
    let filtered = this.logs;
    
    if (filter.level) {
      filtered = filtered.filter(log => log.level === filter.level.toUpperCase());
    }
    
    if (filter.startDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= filter.startDate);
    }
    
    if (filter.endDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) <= filter.endDate);
    }
    
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchLower) ||
        JSON.stringify(log.data).toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }

  /**
   * Clear all logs
   */
  clearLogs() {
    this.logs = [];
    this.saveLogs();
  }

  /**
   * Export logs as JSON
   */
  exportLogs() {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Export logs as CSV
   */
  exportLogsCSV() {
    const headers = ['Timestamp', 'Level', 'Message', 'Data'];
    const rows = this.logs.map(log => [
      log.timestamp,
      log.level,
      log.message,
      JSON.stringify(log.data)
    ]);
    
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    return csv;
  }

  /**
   * Download logs
   */
  downloadLogs(format = 'json') {
    const content = format === 'csv' ? this.exportLogsCSV() : this.exportLogs();
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Get log statistics
   */
  getStatistics() {
    const stats = {
      total: this.logs.length,
      byLevel: {
        DEBUG: 0,
        INFO: 0,
        WARN: 0,
        ERROR: 0
      },
      timeRange: {
        earliest: null,
        latest: null
      }
    };
    
    this.logs.forEach(log => {
      stats.byLevel[log.level]++;
      
      const timestamp = new Date(log.timestamp);
      if (!stats.timeRange.earliest || timestamp < stats.timeRange.earliest) {
        stats.timeRange.earliest = timestamp;
      }
      if (!stats.timeRange.latest || timestamp > stats.timeRange.latest) {
        stats.timeRange.latest = timestamp;
      }
    });
    
    return stats;
  }

  /**
   * Performance timing log
   */
  time(label) {
    const startTime = performance.now();
    
    return {
      end: () => {
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(2);
        this.info(`${label} completed`, { duration: `${duration}ms` });
        return duration;
      }
    };
  }

  /**
   * Group logs
   */
  group(label) {
    if (this.enableConsole) {
      console.group(label);
    }
    
    return {
      end: () => {
        if (this.enableConsole) {
          console.groupEnd();
        }
      }
    };
  }
}

// Create global logger instance
const logger = new Logger({
  level: 'info',
  enableConsole: true,
  enableStorage: true
});

// Export for ES6 modules
export { Logger };
export default Logger;
