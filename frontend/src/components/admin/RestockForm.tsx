import { useState, type FormEvent } from 'react';

interface RestockFormProps {
  sweetName: string;
  currentStock: number;
  onSubmit: (quantity: number) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const RestockForm = ({ sweetName, currentStock, onSubmit, onCancel, isLoading = false }: RestockFormProps) => {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError('Please enter a valid quantity');
      return;
    }

    try {
      await onSubmit(qty);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restock');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-4">
        <p className="text-gray-600">Restocking: <span className="font-semibold">{sweetName}</span></p>
        <p className="text-sm text-gray-500">Current stock: {currentStock}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Add Quantity</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="1"
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-xl"
          placeholder="100"
          autoFocus
        />
      </div>

      {quantity && Number(quantity) > 0 && (
        <p className="text-center text-green-600 font-medium">
          New stock will be: {currentStock + Number(quantity)}
        </p>
      )}

      <div className="flex gap-3 pt-2">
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
          className="flex-1 py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Restocking...' : 'Restock'}
        </button>
      </div>
    </form>
  );
};

export default RestockForm;
