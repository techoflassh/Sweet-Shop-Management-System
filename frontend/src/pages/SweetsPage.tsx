import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { sweetApi } from '../api';
import { useAuth } from '../context';
import { SweetCard, SearchFilter } from '../components';
import type { Sweet, SweetSearchParams, PaginationInfo } from '../types';

const SweetsPage = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState<SweetSearchParams>({});

  // Fetch sweets
  const fetchSweets = useCallback(async (params: SweetSearchParams = {}, page = 1) => {
    setIsLoading(true);
    setError('');

    try {
      const hasFilters = Object.keys(params).length > 0;
      const response = hasFilters
        ? await sweetApi.search({ ...params, page, limit: 12 })
        : await sweetApi.getAll(page, 12);

      setSweets(response.data.sweets);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sweets');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchSweets();
  }, [fetchSweets]);

  // Handle search
  const handleSearch = (params: SweetSearchParams) => {
    setSearchParams(params);
    fetchSweets(params, 1);
  };

  // Handle purchase
  const handlePurchase = async (id: string, quantity: number) => {
    await sweetApi.purchase(id, quantity);
    // Refresh sweets to update stock
    fetchSweets(searchParams, pagination?.page || 1);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    fetchSweets(searchParams, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-100 via-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold bg-linear-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              🍰 Sweet Shop
            </Link>

            <nav className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <span className="text-gray-600 hidden sm:block">
                    Hi, <span className="font-semibold">{user?.name}</span>
                    {isAdmin && (
                      <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                        Admin
                      </span>
                    )}
                  </span>
                  <button
                    onClick={logout}
                    className="px-4 py-2 text-gray-600 hover:text-pink-600 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-gray-600 hover:text-pink-600 transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="px-4 py-2 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all">
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Our Sweets</h1>
          <p className="text-gray-600 mt-1">Explore our delicious collection</p>
        </div>

        {/* Search & Filter */}
        <SearchFilter onSearch={handleSearch} isLoading={isLoading} />

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl mb-8">
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && sweets.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍰</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No sweets found</h3>
            <p className="text-gray-500">Try adjusting your search filters</p>
          </div>
        )}

        {/* Sweets Grid */}
        {!isLoading && sweets.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sweets.map((sweet) => (
                <SweetCard key={sweet._id} sweet={sweet} onPurchase={handlePurchase} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, pagination.page - 2) + i;
                    if (pageNum > pagination.totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          pageNum === pagination.page
                            ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white'
                            : 'border border-gray-300 hover:bg-white'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            )}

            {/* Results Info */}
            {pagination && (
              <p className="text-center text-gray-500 mt-4">
                Showing {sweets.length} of {pagination.total} sweets
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default SweetsPage;
