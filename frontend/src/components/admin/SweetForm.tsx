import { useState, type FormEvent, useEffect } from 'react';
import type { Sweet, SweetCategory, CreateSweetData, UpdateSweetData } from '../../types';

interface SweetFormProps {
  sweet?: Sweet | null;
  onSubmit: (data: CreateSweetData | UpdateSweetData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CATEGORIES: SweetCategory[] = [
  'CAKE', 'PASTRY', 'COOKIE', 'CHOCOLATE', 'CANDY', 'INDIAN', 'ICE_CREAM', 'OTHER'
];

const SweetForm = ({ sweet, onSubmit, onCancel, isLoading = false }: SweetFormProps) => {
  const [name, setName] = useState(sweet?.name || '');
  const [category, setCategory] = useState<SweetCategory>(sweet?.category || 'OTHER');
  const [price, setPrice] = useState(sweet?.price?.toString() || '');
  const [quantity, setQuantity] = useState(sweet?.quantity?.toString() || '0');
  const [description, setDescription] = useState(sweet?.description || '');
  const [error, setError] = useState('');

  const isEdit = !!sweet;

  useEffect(() => {
    if (sweet) {
      setName(sweet.name);
      setCategory(sweet.category);
      setPrice(sweet.price.toString());
      setQuantity(sweet.quantity.toString());
      setDescription(sweet.description || '');
    }
  }, [sweet]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!price || Number(price) < 0) {
      setError('Valid price is required');
      return;
    }

    const data: CreateSweetData | UpdateSweetData = {
      name: name.trim(),
      category,
      price: Number(price),
      quantity: Number(quantity) || 0,
      ...(description.trim() && { description: description.trim() }),
    };

    try {
      await onSubmit(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save sweet');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          placeholder="Chocolate Truffle"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SweetCategory)}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      {/* Price & Quantity */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            min="0"
            step="0.01"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            placeholder="299.99"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="0"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            placeholder="50"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
          placeholder="A delicious treat..."
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 py-2 px-4 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : isEdit ? 'Update Sweet' : 'Add Sweet'}
        </button>
      </div>
    </form>
  );
};

export default SweetForm;
