/**
 * ImportMetadata Model - Metadata for import sessions
 * Tracks import settings, statistics, and file information
 */
export class ImportMetadata {
  constructor({
    importId,
    chatId,
    sourceFile,
    sourceType,
    importDate,
    fileSize,
    dateRange,
    options,
    statistics,
    status
  }) {
    this.importId = importId;
    this.chatId = chatId;
    this.sourceFile = sourceFile;
    this.sourceType = sourceType;
    this.importDate = importDate;
    this.fileSize = fileSize;
    this.dateRange = dateRange;
    this.options = options || {};
    this.statistics = statistics || {};
    this.status = status || 'completed';
  }
  
  /**
   * Create import metadata from import result
   */
  static fromImportResult(importResult, options = {}) {
    return new ImportMetadata({
      importId: `import-${Date.now()}`,
      chatId: importResult.id,
      sourceFile: importResult.sourceFile,
      sourceType: importResult.sourceType,
      importDate: importResult.importDate,
      fileSize: options.fileSize || 0,
      dateRange: importResult.dateRange,
      options: {
        startDate: options.startDate,
        endDate: options.endDate,
        useDateFilter: !!(options.startDate || options.endDate)
      },
      statistics: {
        messageCount: importResult.messageCount,
        fileCount: importResult.fileCount,
        participantCount: importResult.participants?.length || 0,
        isGroup: importResult.isGroup,
        mediaStats: importResult.mediaStats || null
      },
      status: 'completed'
    });
  }
  
  /**
   * Check if import used date filtering
   */
  usedDateFilter() {
    return this.options.useDateFilter;
  }
  
  /**
   * Get formatted file size
   */
  getFormattedFileSize() {
    const bytes = this.fileSize;
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
  
  /**
   * Get import duration
   */
  getImportDuration() {
    if (!this.importDate) return null;
    const now = new Date();
    const diff = now - new Date(this.importDate);
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h`;
  }
}

export default ImportMetadata;
