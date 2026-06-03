import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';
import { FiEye, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';

export default function SaleTable({ refresh, onEdit }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedSale, setSelectedSale] = useState(null);
  const [viewModal, setViewModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const perPage = 10;

  useEffect(() => {
    fetchSales();
  }, [refresh]);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await api.get('/sales');
      setSales(res.data.data || []);
    } catch {
      toast.error('Failed to fetch sales');
    } finally {
      setLoading(false);
    }
  };

  const viewSale = async (id) => {
    try {
      const res = await api.get(`/sales/${id}`);
      const data = res.data.data || [];
      const saleInfo = data[0] || {};
      setSelectedSale({
        ...saleInfo,
        items: data,
      });
      setViewModal(true);
    } catch {
      toast.error('Failed to fetch sale details');
    }
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/sales/${deleteId}`);
      toast.success('Sale deleted successfully');
      setDeleteModal(false);
      setDeleteId(null);
      fetchSales();
    } catch {
      toast.error('Failed to delete sale');
    }
  };

  const filtered = sales.filter((s) => {
    const q = search.toLowerCase();
    return (
      String(s.invoiceNumber).includes(q) ||
      (s.firstName && s.firstName.toLowerCase().includes(q)) ||
      (s.lastName && s.lastName.toLowerCase().includes(q)) ||
      (s.paymentMethod && s.paymentMethod.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <LoadingSpinner size="lg" text="Loading sales..." />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-primary mb-4">Sales Records</h2>

      <input
        type="text"
        placeholder="Search by invoice, customer, or payment method..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary mb-4"
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 text-left text-sm text-gray-600">
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((s) => (
              <tr key={s.invoiceNumber} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-primary">#{s.invoiceNumber}</td>
                <td className="px-4 py-3">{s.firstName} {s.lastName}</td>
                <td className="px-4 py-3 text-sm">
                  {new Date(s.salesDate).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 bg-blue-50 text-primary text-xs rounded-full">
                    {s.paymentMethod}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  RWF {Number(s.totalAmountPaid).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => viewSale(s.invoiceNumber)}
                      className="p-1.5 text-secondary hover:bg-blue-50 rounded-lg transition-colors"
                      title="View"
                    >
                      <FiEye size={16} />
                    </button>
                    <button
                      onClick={() => onEdit && onEdit(s.invoiceNumber)}
                      className="p-1.5 text-primary hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FiEdit2 size={16} />
                    </button>
                    <button
                      onClick={() => confirmDelete(s.invoiceNumber)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-400">
                  No sales found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              Prev
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewModal && selectedSale && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-primary">
                Sale #{selectedSale.invoiceNumber}
              </h3>
              <button onClick={() => setViewModal(false)} className="text-gray-400 hover:text-gray-600">
                <FiX size={20} />
              </button>
            </div>
            <div className="space-y-2 text-sm mb-4">
              <p><span className="font-medium">Customer:</span> {selectedSale.firstName} {selectedSale.lastName}</p>
              <p><span className="font-medium">Date:</span> {new Date(selectedSale.salesDate).toLocaleString()}</p>
              <p><span className="font-medium">Payment:</span> {selectedSale.paymentMethod}</p>
            </div>
            <hr className="mb-3" />
            <h4 className="font-semibold mb-2">Items</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-2 py-1">Product</th>
                  <th className="px-2 py-1">Qty</th>
                  <th className="px-2 py-1">Price</th>
                  <th className="px-2 py-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedSale.items && selectedSale.items.map((item, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-2 py-1">{item.productName}</td>
                    <td className="px-2 py-1">{item.quantity}</td>
                    <td className="px-2 py-1">RWF {Number(item.itemUnitPrice).toLocaleString()}</td>
                    <td className="px-2 py-1 text-right">RWF {Number(item.subtotal).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right mt-3 text-lg font-bold text-primary">
              Total: RWF {Number(selectedSale.totalAmountPaid).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 text-center">
            <FiTrash2 size={40} className="mx-auto text-red-500 mb-3" />
            <h3 className="text-lg font-bold mb-2">Confirm Delete</h3>
            <p className="text-gray-500 mb-4">Are you sure you want to delete this sale?</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
