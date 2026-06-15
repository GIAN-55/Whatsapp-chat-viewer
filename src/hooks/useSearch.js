/**
 * useSearch - Custom hook for search operations
 * Encapsulates search logic using searchService
 */
import { useState, useCallback } from 'react';
import * as searchService from '../services/searchService';

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const search = useCallback((items, searchQuery) => {
    setQuery(searchQuery);
    const searchResults = searchService.searchMessages(items, searchQuery);
    setResults(searchResults);
    setCurrentIndex(searchResults.length > 0 ? 0 : -1);
    return searchResults;
  }, []);

  const searchFiles = useCallback((files, searchQuery) => {
    setQuery(searchQuery);
    const searchResults = searchService.searchFiles(files, searchQuery);
    setResults(searchResults);
    setCurrentIndex(searchResults.length > 0 ? 0 : -1);
    return searchResults;
  }, []);

  const nextResult = useCallback(() => {
    if (results.length === 0) return;
    const newIndex = searchService.navigateResults(results, currentIndex, 'next');
    setCurrentIndex(newIndex);
  }, [results, currentIndex]);

  const previousResult = useCallback(() => {
    if (results.length === 0) return;
    const newIndex = searchService.navigateResults(results, currentIndex, 'previous');
    setCurrentIndex(newIndex);
  }, [results, currentIndex]);

  const highlightText = useCallback((text) => {
    return searchService.highlightMatches(text, query);
  }, [query]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setCurrentIndex(-1);
  }, []);

  return {
    // State
    query,
    results,
    currentIndex,
    
    // Actions
    search,
    searchFiles,
    nextResult,
    previousResult,
    highlightText,
    clearSearch,
    setQuery
  };
}

export default useSearch;
