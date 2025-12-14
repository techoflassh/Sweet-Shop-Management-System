import { useState } from 'react';
import type { Sweet } from '../../types';
import { useAuth } from '../../context';

interface SweetCardProps {
  sweet: Sweet;
  onPurchase: (id: string, quantity: number) => Promise<void>;
}

const SweetCard = ({ sweet, onPurchase }: SweetCardProps) => {
  const { isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isOutOfStock = sweet.quantity === 0;
  const maxQuantity = Math.min(sweet.quantity, 10);

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      setMessage({ type: 'error', text: 'Please login to purchase' });
      return;
    }

    setIsPurchasing(true);
    setMessage(null);

    try {
      await onPurchase(sweet._id, quantity);
      setMessage({ type: 'success', text: `Purchased ${quantity} item(s)!` });
      setQuantity(1);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Purchase failed' });
    } finally {
      setIsPurchasing(false);
    }
  };

  // Category colors
  const categoryColors: Record<string, string> = {
    CAKE: 'bg-pink-100 text-pink-700',
    PASTRY: 'bg-amber-100 text-amber-700',
    COOKIE: 'bg-yellow-100 text-yellow-700',
    CHOCOLATE: 'bg-amber-900/20 text-amber-900',
    CANDY: 'bg-purple-100 text-purple-700',
    INDIAN: 'bg-orange-100 text-orange-700',
    ICE_CREAM: 'bg-cyan-100 text-cyan-700',
    OTHER: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden flex flex-col">
      {/* Category Badge */}
      <div className="p-4 pb-0">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColors[sweet.category] || categoryColors.OTHER}`}>
          {sweet.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex-1">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">{sweet.name}</h3>
        {sweet.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{sweet.description}</p>
        )}
        
        {/* Price & Stock */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-pink-600">₹{sweet.price.toFixed(2)}</span>
          <span className={`text-sm font-medium ${isOutOfStock ? 'text-red-500' : 'text-green-600'}`}>
            {isOutOfStock ? 'Out of Stock' : `${sweet.quantity} in stock`}
          </span>
        </div>

        {/* Message */}
        {message && (
          <div className={`text-sm px-3 py-2 rounded-lg mb-3 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 pt-0 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-3">
          {/* Quantity Selector */}
          <select
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            disabled={isOutOfStock || isPurchasing}
            className="px-3 py-2 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>

          {/* Purchase Button */}
          <button
            onClick={handlePurchase}
            disabled={isOutOfStock || isPurchasing}
            className="flex-1 py-2 px-4 bg-linear-to-r from-pink-500 to-purple-600 text-white font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            {isPurchasing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Buying...
              </span>
            ) : isOutOfStock ? (
              'Sold Out'
            ) : (
              'Buy Now'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SweetCard;
