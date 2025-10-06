import { useState, useMemo, useCallback } from 'react';

interface UsePaginationProps<T> {
  data: T[];
  initialItemsPerPage?: number;
  searchFields?: (keyof T)[];
  filterFn?: (item: T, filters: Record<string, any>) => boolean;
}

interface PaginationState {
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filters: Record<string, any>;
}

/**
 * Custom hook for managing pagination, search, sorting and filtering
 * 
 * This hook provides comprehensive data management functionality:
 * - Pagination with configurable items per page
 * - Search across multiple fields
 * - Sorting by any field in ascending or descending order
 * - Custom filtering with user-defined filter functions
 * - Automatic recalculation when data or filters change
 * 
 * Usage:
 * const {
 *   paginatedData,
 *   currentPage,
 *   totalPages,
 *   totalItems,
 *   itemsPerPage,
 *   searchTerm,
 *   sortBy,
 *   sortOrder,
 *   filters,
 *   setCurrentPage,
 *   setItemsPerPage,
 *   setSearchTerm,
 *   setSorting,
 *   setFilters,
 *   resetFilters
 * } = usePagination({
 *   data: users,
 *   searchFields: ['name', 'email'],
 *   filterFn: (user, filters) => {
 *     if (filters.role && user.role !== filters.role) return false;
 *     if (filters.status && user.status !== filters.status) return false;
 *     return true;
 *   }
 * });
 */
export const usePagination = <T extends Record<string, any>>({
  data,
  initialItemsPerPage = 10,
  searchFields = [],
  filterFn
}: UsePaginationProps<T>) => {
  const [state, setState] = useState<PaginationState>({
    currentPage: 1,
    itemsPerPage: initialItemsPerPage,
    searchTerm: '',
    sortBy: '',
    sortOrder: 'asc',
    filters: {}
  });

  // Filter and search data
  const filteredData = useMemo(() => {
    if (!Array.isArray(data)) {
      return [];
    }
    
    let result = [...data];

    // Apply search filter
    if (state.searchTerm && searchFields.length > 0) {
      const searchLower = state.searchTerm.toLowerCase();
      result = result.filter(item => 
        searchFields.some(field => {
          const value = item[field];
          // Verificação mais robusta para valores null, undefined ou vazios
          if (value == null || value === undefined || value === '') return false;
          try {
            return String(value).toLowerCase().includes(searchLower);
          } catch (error) {
            console.warn('Erro ao processar campo de busca:', field, value, error);
            return false;
          }
        })
      );
    }

    // Apply custom filters
    if (filterFn) {
      result = result.filter(item => filterFn(item, state.filters));
    }

    return result;
  }, [data, state.searchTerm, state.filters, searchFields, filterFn]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!state.sortBy) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = a[state.sortBy];
      const bValue = b[state.sortBy];

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Handle different data types
      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        // Fallback to string comparison
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return state.sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [filteredData, state.sortBy, state.sortOrder]);

  // Calculate pagination
  const totalItems = sortedData.length;
  const totalPages = Math.ceil(totalItems / state.itemsPerPage);
  const startIndex = (state.currentPage - 1) * state.itemsPerPage;
  const endIndex = startIndex + state.itemsPerPage;
  const paginatedData = useMemo(() => {
    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = startIndex + state.itemsPerPage;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, state.currentPage, state.itemsPerPage]);

  // Actions
  const setCurrentPage = useCallback((page: number) => {
    setState(prev => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, totalPages))
    }));
  }, [totalPages]);

  const setItemsPerPage = useCallback((itemsPerPage: number) => {
    setState(prev => {
      const newTotalPages = Math.ceil(totalItems / itemsPerPage);
      return {
        ...prev,
        itemsPerPage,
        currentPage: Math.min(prev.currentPage, newTotalPages)
      };
    });
  }, [totalItems]);

  const setSearchTerm = useCallback((searchTerm: string) => {
    setState(prev => ({
      ...prev,
      searchTerm,
      currentPage: 1 // Reset to first page when searching
    }));
  }, []);

  const setSorting = useCallback((sortBy: string, sortOrder: 'asc' | 'desc') => {
    setState(prev => ({
      ...prev,
      sortBy,
      sortOrder
    }));
  }, []);

  const setFilters = useCallback((filters: Record<string, any>) => {
    setState(prev => ({
      ...prev,
      filters,
      currentPage: 1 // Reset to first page when filtering
    }));
  }, []);

  const updateFilter = useCallback((key: string, value: any) => {
    setState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: value
      },
      currentPage: 1
    }));
  }, []);

  const removeFilter = useCallback((key: string) => {
    setState(prev => {
      const newFilters = { ...prev.filters };
      delete newFilters[key];
      return {
        ...prev,
        filters: newFilters,
        currentPage: 1
      };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      searchTerm: '',
      filters: {},
      currentPage: 1
    }));
  }, []);

  const resetPagination = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentPage: 1
    }));
  }, []);

  return {
    // Data
    paginatedData,
    filteredData,
    sortedData,
    
    // Pagination info
    currentPage: state.currentPage,
    totalPages,
    totalItems,
    itemsPerPage: state.itemsPerPage,
    
    // Current state
    searchTerm: state.searchTerm,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
    filters: state.filters,
    
    // Actions
    setCurrentPage,
    setItemsPerPage,
    setSearchTerm,
    setSorting,
    setFilters,
    updateFilter,
    removeFilter,
    resetFilters,
    resetPagination,
    
    // Computed values
    hasFilters: state.searchTerm !== '' || Object.keys(state.filters).length > 0,
    isEmpty: paginatedData.length === 0,
    isFiltered: totalItems !== (data?.length || 0)
  };
};

export default usePagination;