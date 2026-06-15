/**
 * useExport - Custom hook for export operations
 * Encapsulates export logic using exportService
 */
import { useState, useCallback } from 'react';
import * as exportService from '../services/exportService';

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState(null);

  const exportImages = useCallback(async (files) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    
    try {
      await exportService.exportImages(files);
      setExportProgress(100);
      return true;
    } catch (error) {
      setExportError(error.message);
      return false;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const exportVideos = useCallback(async (files) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    
    try {
      await exportService.exportVideos(files);
      setExportProgress(100);
      return true;
    } catch (error) {
      setExportError(error.message);
      return false;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const exportDocuments = useCallback(async (files) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    
    try {
      await exportService.exportDocuments(files);
      setExportProgress(100);
      return true;
    } catch (error) {
      setExportError(error.message);
      return false;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const exportAudios = useCallback(async (files) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    
    try {
      await exportService.exportAudios(files);
      setExportProgress(100);
      return true;
    } catch (error) {
      setExportError(error.message);
      return false;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const exportLinks = useCallback(async (links) => {
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    
    try {
      await exportService.exportLinks(links);
      setExportProgress(100);
      return true;
    } catch (error) {
      setExportError(error.message);
      return false;
    } finally {
      setIsExporting(false);
    }
  }, []);

  const selectStickers = useCallback((stickers) => {
    return exportService.selectStickers(stickers);
  }, []);

  const resetExport = useCallback(() => {
    setIsExporting(false);
    setExportProgress(0);
    setExportError(null);
  }, []);

  return {
    // State
    isExporting,
    exportProgress,
    exportError,
    
    // Actions
    exportImages,
    exportVideos,
    exportDocuments,
    exportAudios,
    exportLinks,
    selectStickers,
    resetExport
  };
}

export default useExport;
