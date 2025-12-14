import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { sweetApi } from '../../api';
import { useAuth } from '../../context';
import { Modal, ConfirmDialog, SweetForm, RestockForm } from '../../components';
import type { Sweet, CreateSweetData, UpdateSweetData } from '../../types';

type ModalType = 'add' | 'edit' | 'delete' | 'restock' | null;

const AdminSweetsPage = () => {
  const { user, logout } = useAuth();
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modal state
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedSweet, setSelectedSweet] = useState<Sweet | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch sweets
  const fetchSweets = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await sweetApi.getAll(1, 100);
      setSweets(response.data.sweets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sweets');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSweets();
  }, [fetchSweets]);

  // Show success message temporarily
  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Handle Add Sweet
  const handleAdd = async (data: CreateSweetData | UpdateSweetData) => {
    setIsSubmitting(true);
    try {
      await sweetApi.create(data as CreateSweetData);
      showSuccess('Sweet added successfully!');
      setModalType(null);
      fetchSweets();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit Sweet
  const handleEdit = async (data: CreateSweetData | UpdateSweetData) => {
    if (!selectedSweet) return;
    setIsSubmitting(true);
    try {
      await sweetApi.update(selectedSweet._id, data as UpdateSweetData);
      showSuccess('Sweet updated successfully!');
      setModalType(null);
      setSelectedSweet(null);
      fetchSweets();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Sweet
  const handleDelete = async () => {
    if (!selectedSweet) return;
    setIsSubmitting(true);
    try {
      await sweetApi.delete(selectedSweet._id);
      showSuccess('Sweet deleted successfully!');
      setModalType(null);
      setSelectedSweet(null);
      fetchSweets();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Restock
  const handleRestock = async (quantity: number) => {
    if (!selectedSweet) return;
    setIsSubmitting(true);
    try {
      await sweetApi.restock(selectedSweet._id, quantity);
      showSuccess(`Added ${quantity} items to stock!`);
      setModalType(null);
      setSelectedSweet(null);
      fetchSweets();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open modals
  const openEditModal = (sweet: Sweet) => {
    setSelectedSweet(sweet);
    setModalType('edit');
  };

  const openDeleteModal = (sweet: Sweet) => {
    setSelectedSweet(sweet);
    setModalType('delete');
  };

  const openRestockModal = (sweet: Sweet) => {
    setSelectedSweet(sweet);
    setModalType('restock');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-2xl font-bold text-purple-600">
                🍰 Sweet Shop
              </Link>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">{user?.name}</span>
              <Link to="/sweets" className="text-gray-600 hover:text-purple-600">
                View Shop
              </Link>
              <button onClick={logout} className="text-gray-600 hover:text-red-600">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Sweets</h1>
            <p className="text-gray-600">Add, edit, delete, and restock your inventory</p>
          </div>
          <button
            onClick={() => setModalType('add')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <span>+</span> Add Sweet
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
            {successMessage}
          </div>
        )}

        {/* Loading */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          /* Table */
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sweets.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        No sweets found. Add your first sweet!
                      </td>
                    </tr>
                  ) : (
                    sweets.map((sweet) => (
                      <tr key={sweet._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{sweet.name}</div>
                          {sweet.description && (
                            <div className="text-sm text-gray-500 truncate max-w-xs">{sweet.description}</div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                            {sweet.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-900">₹{sweet.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span className={`font-medium ${sweet.quantity === 0 ? 'text-red-600' : sweet.quantity < 10 ? 'text-amber-600' : 'text-green-600'}`}>
                            {sweet.quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openRestockModal(sweet)}
                              className="px-3 py-1 text-sm bg-green-100 text-green-700 hover:bg-green-200 rounded transition-colors"
                            >
                              Restock
                            </button>
                            <button
                              onClick={() => openEditModal(sweet)}
                              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 rounded transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => openDeleteModal(sweet)}
                              className="px-3 py-1 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add Modal */}
      <Modal isOpen={modalType === 'add'} onClose={() => setModalType(null)} title="Add New Sweet">
        <SweetForm
          onSubmit={handleAdd}
          onCancel={() => setModalType(null)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={modalType === 'edit'} onClose={() => { setModalType(null); setSelectedSweet(null); }} title="Edit Sweet">
        <SweetForm
          sweet={selectedSweet}
          onSubmit={handleEdit}
          onCancel={() => { setModalType(null); setSelectedSweet(null); }}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={modalType === 'delete'}
        onClose={() => { setModalType(null); setSelectedSweet(null); }}
        onConfirm={handleDelete}
        title="Delete Sweet"
        message={`Are you sure you want to delete "${selectedSweet?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={isSubmitting}
        variant="danger"
      />

      {/* Restock Modal */}
      <Modal isOpen={modalType === 'restock'} onClose={() => { setModalType(null); setSelectedSweet(null); }} title="Restock Sweet" size="sm">
        {selectedSweet && (
          <RestockForm
            sweetName={selectedSweet.name}
            currentStock={selectedSweet.quantity}
            onSubmit={handleRestock}
            onCancel={() => { setModalType(null); setSelectedSweet(null); }}
            isLoading={isSubmitting}
          />
        )}
      </Modal>
    </div>
  );
};

export default AdminSweetsPage;
