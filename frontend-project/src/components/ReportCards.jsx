import { FiUsers, FiPackage, FiShoppingCart, FiDollarSign } from 'react-icons/fi';

const icons = {
  customers: FiUsers,
  products: FiPackage,
  sales: FiShoppingCart,
  revenue: FiDollarSign,
};

const colors = {
  customers: { bg: 'bg-blue-50', icon: 'text-secondary' },
  products: { bg: 'bg-green-50', icon: 'text-success' },
  sales: { bg: 'bg-purple-50', icon: 'text-purple-600' },
  revenue: { bg: 'bg-orange-50', icon: 'text-orange-600' },
};

export default function ReportCards({ title, data, loading }) {
  const items = [
    { key: 'customers', label: 'Customers Served', value: data?.customersServed || 0 },
    { key: 'products', label: 'Products Sold', value: data?.productsSold || 0 },
    { key: 'sales', label: 'Sales Made', value: data?.salesMade || 0 },
    { key: 'revenue', label: 'Total Revenue', value: data?.totalRevenue || 0, isCurrency: true },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-bold text-primary mb-4">{title}</h3>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse bg-gray-100 h-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((item) => {
            const Icon = icons[item.key];
            const color = colors[item.key];
            return (
              <div
                key={item.key}
                className={`${color.bg} rounded-lg p-4 flex items-center gap-3`}
              >
                <div className={`${color.icon} bg-white p-2 rounded-lg shadow-sm`}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className="text-lg font-bold text-gray-800">
                    {item.isCurrency
                      ? `RWF ${Number(item.value).toLocaleString()}`
                      : Number(item.value).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
