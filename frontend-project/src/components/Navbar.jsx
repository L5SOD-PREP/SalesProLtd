import { FiMenu, FiX } from 'react-icons/fi';

export default function Navbar({ sidebarOpen, setSidebarOpen }) {
  return (
    <nav className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md fixed top-0 left-0 right-0 z-30 h-14">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white hover:bg-secondary p-1.5 rounded-lg transition-colors"
        >
          {sidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
        <h1 className="text-lg font-bold tracking-wide">SalesPro Ltd - SRMS</h1>
      </div>
    </nav>
  );
}
