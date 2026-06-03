import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  FiUsers,
  FiPackage,
  FiShoppingCart,
  FiDollarSign,
  FiArrowRight,
} from 'react-icons/fi';

const cards = [
  { label: 'Total Customers', key: 'customers', icon: FiUsers, color: 'bg-blue-50 text-secondary', link: '/customers' },
  { label: 'Total Products', key: 'products', icon: FiPackage, color: 'bg-green-50 text-success', link: '/products' },
  { label: 'Total Sales', key: 'sales', icon: FiShoppingCart, color: 'bg-purple-50 text-purple-600', link: '/sales' },
  { label: 'Total Revenue', key: 'revenue', icon: FiDollarSign, color: 'bg-orange-50 text-orange-600', link: '/reports' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [custRes, prodRes, salesRes] = await Promise.all([
        api.get('/customers'),
        api.get('/products'),
        api.get('/reports/daily'),
      ]);
      setStats({
        customers: custRes.data.data?.length || 0,
        products: prodRes.data.data?.length || 0,
        sales: salesRes.data.data?.salesMade || 0,
        revenue: salesRes.data.data?.totalRevenue || 0,
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your sales metrics.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key];
          const isCurrency = card.key === 'revenue';

          return (
            <Link
              key={card.key}
              to={card.link}
              className={`${card.color} rounded-xl p-5 flex items-center justify-between hover:shadow-md transition-shadow group`}
            >
              <div>
                <p className="text-sm opacity-80">{card.label}</p>
                <p className="text-2xl font-bold mt-1">
                  {isCurrency
                    ? `RWF ${Number(value).toLocaleString()}`
                    : Number(value).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Icon size={32} className="opacity-80" />
                <FiArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-primary mb-2">Quick Info</h2>
            <p className="text-gray-600 text-sm">
              SalesPro Ltd &mdash; Electronic Equipment Sales, Huye District, Rwanda.
            </p>
            <p className="text-gray-600 text-sm mt-2">
              Use the sidebar to manage customers, products, sales, and generate reports.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
