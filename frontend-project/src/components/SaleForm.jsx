import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

export default function SaleForm({ onSuccess, editSale }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerNumber: '',
    paymentMethod: 'Cash',
  });
  const [rows, setRows] = useState([{ productCode: '', quantity: 1 }]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (editSale) {
      setForm({
        customerNumber: editSale.customerNumber || '',
        paymentMethod: editSale.paymentMethod || 'Cash',
      });
      if (editSale.items) {
        setRows(
          editSale.items.map((i) => ({
            productCode: i.productCode,
            quantity: i.quantity,
          }))
        );
      }
    }
  }, [editSale]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data.data || []);
    } catch {
      // silent
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data.data || []);
    } catch {
      // silent
    }
  };

  const getProductPrice = (code) => {
    const p = products.find((x) => x.productCode === Number(code));
    return p ? Number(p.unitPrice) : 0;
  };

  const getProductName = (code) => {
    const p = products.find((x) => x.productCode === Number(code));
    return p ? p.productName : '';
  };

  const handleRowChange = (index, field, value) => {
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: value };
    setRows(updated);
  };

  const addRow = () => {
    setRows([...rows, { productCode: '', quantity: 1 }]);
  };

  const removeRow = (index) => {
    if (rows.length === 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const totalAmount = rows.reduce((sum, r) => {
    return sum + (r.quantity || 0) * getProductPrice(r.productCode);
  }, 0);

  const validate = () => {
    const errs = {};
    if (!form.customerNumber) errs.customerNumber = 'Customer is required';
    if (!form.paymentMethod) errs.paymentMethod = 'Payment method is required';
    const validRows = rows.filter((r) => r.productCode && r.quantity > 0);
    if (validRows.length === 0) errs.products = 'At least one product is required';
    rows.forEach((r, i) => {
      if (!r.productCode) errs[`row_${i}`] = 'Select a product';
      if (r.quantity < 1) errs[`qty_${i}`] = 'Quantity must be > 0';
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        customerNumber: Number(form.customerNumber),
        paymentMethod: form.paymentMethod,
        products: rows
          .filter((r) => r.productCode && r.quantity > 0)
          .map((r) => ({
            productCode: Number(r.productCode),
            quantity: Number(r.quantity),
          })),
      };

      if (editSale) {
        await api.put(`/sales/${editSale.invoiceNumber}`, payload);
        toast.success('Sale updated successfully');
      } else {
        await api.post('/sales', payload);
        toast.success('Sale recorded successfully');
      }

      setForm({ customerNumber: '', paymentMethod: 'Cash' });
      setRows([{ productCode: '', quantity: 1 }]);
      setErrors({});
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save sale');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({ customerNumber: '', paymentMethod: 'Cash' });
    setRows([{ productCode: '', quantity: 1 }]);
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-primary mb-4">
        {editSale ? 'Edit Sale' : 'Add Sale'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
          <select
            name="customerNumber"
            value={form.customerNumber}
            onChange={(e) => setForm({ ...form, customerNumber: e.target.value })}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary ${
              errors.customerNumber ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select Customer</option>
            {customers.map((c) => (
              <option key={c.customerNumber} value={c.customerNumber}>
                {c.firstName} {c.lastName} - {c.telephone}
              </option>
            ))}
          </select>
          {errors.customerNumber && <p className="text-red-500 text-xs mt-1">{errors.customerNumber}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="Cash">Cash</option>
            <option value="Mobile Money">Mobile Money</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Credit Card">Credit Card</option>
          </select>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-3">Products</h3>

      <div className="overflow-x-auto">
        <table className="w-full mb-3">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-3 py-2 text-sm text-gray-600">Product</th>
              <th className="px-3 py-2 text-sm text-gray-600">Quantity</th>
              <th className="px-3 py-2 text-sm text-gray-600">Unit Price</th>
              <th className="px-3 py-2 text-sm text-gray-600">Subtotal</th>
              <th className="px-3 py-2 text-sm text-gray-600"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-t border-gray-100">
                <td className="px-3 py-2">
                  <select
                    value={row.productCode}
                    onChange={(e) => handleRowChange(idx, 'productCode', e.target.value)}
                    className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
                      errors[`row_${idx}`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select Product</option>
                    {products.map((p) => (
                      <option key={p.productCode} value={p.productCode}>
                        {p.productName}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) => handleRowChange(idx, 'quantity', Number(e.target.value))}
                    className={`w-20 px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
                      errors[`qty_${idx}`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </td>
                <td className="px-3 py-2 text-sm text-gray-700">
                  {getProductPrice(row.productCode)
                    ? `RWF ${getProductPrice(row.productCode).toLocaleString()}`
                    : '-'}
                </td>
                <td className="px-3 py-2 text-sm font-medium text-primary">
                  {(row.quantity && row.productCode)
                    ? `RWF ${((row.quantity || 0) * getProductPrice(row.productCode)).toLocaleString()}`
                    : '-'}
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    disabled={rows.length === 1}
                    className="text-red-500 hover:text-red-700 disabled:text-gray-300 text-sm"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={addRow}
        className="text-secondary hover:text-primary text-sm font-medium mb-4"
      >
        + Add Product
      </button>

      <div className="flex justify-end mb-4">
        <div className="bg-primary/5 px-6 py-3 rounded-lg">
          <span className="text-gray-600 font-medium">Total Amount: </span>
          <span className="text-xl font-bold text-primary">
            RWF {totalAmount.toLocaleString()}
          </span>
        </div>
      </div>

      {errors.products && (
        <p className="text-red-500 text-sm mb-3">{errors.products}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-success text-white px-5 py-2 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {submitting && <LoadingSpinner size="sm" text="" />}
          {editSale ? 'Update Sale' : 'Save Sale'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="bg-gray-200 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
