import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FiGrid,
  FiUsers,
  FiPackage,
  FiShoppingCart,
  FiBarChart2,
  FiLogOut,
  FiX,
} from 'react-icons/fi';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { path: '/customers', label: 'Customer', icon: FiUsers },
  { path: '/products', label: 'Product', icon: FiPackage },
  { path: '/sales', label: 'Sales', icon: FiShoppingCart },
  { path: '/reports', label: 'Reports', icon: FiBarChart2 },
];

export default function Sidebar({ open, setOpen }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed top-14 left-0 bottom-0 w-64 bg-primary text-white z-20 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="px-4 py-3 border-b border-white/10">
            <p className="text-sm text-blue-200">Signed in as</p>
            <p className="font-semibold truncate">{user?.username || 'User'}</p>
          </div>

          <nav className="flex-1 overflow-y-auto py-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-secondary text-white'
                      : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/10 p-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-blue-200 hover:bg-red-500/20 hover:text-red-300 transition-colors"
            >
              <FiLogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
