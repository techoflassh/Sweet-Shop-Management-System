import { Link } from 'react-router-dom';
import { useAuth } from '../context';

const Home = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();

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
                  <span className="text-gray-600">
                    Hi, <span className="font-semibold">{user?.name}</span>
                    {isAdmin && (
                      <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                        Admin
                      </span>
                    )}
                  </span>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="text-gray-600 hover:text-purple-600 transition-colors"
                    >
                      Dashboard
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="px-4 py-2 text-gray-600 hover:text-pink-600 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-gray-600 hover:text-pink-600 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            Delicious Sweets,
            <br />
            <span className="bg-linear-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Delivered Fresh
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Explore our collection of handcrafted sweets, from traditional favorites to modern delights.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/sweets"
              className="px-8 py-3 bg-linear-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
            >
              Browse Sweets
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="px-8 py-3 bg-white text-gray-700 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all border border-gray-200"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          {[
            { icon: '🎂', title: 'Fresh Baked', desc: 'Made fresh daily with premium ingredients' },
            { icon: '🚚', title: 'Fast Delivery', desc: 'Quick delivery to your doorstep' },
            { icon: '⭐', title: 'Top Quality', desc: 'Only the finest sweets make the cut' },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Home;
