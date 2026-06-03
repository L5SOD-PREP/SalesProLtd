import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

export default function ProductForm({ onSuccess }) {
  const [form, setForm] = useState({
    productName: '',
    quantitySold: 0,
    unitPrice: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setForm({ ...form, [e.target.name]: value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.productName.trim()) errs.productName = 'Product name is required';
    if (form.quantitySold < 0) errs.quantitySold = 'Quantity must be >= 0';
    if (!form.unitPrice || Number(form.unitPrice) <= 0) errs.unitPrice = 'Unit price must be > 0';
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
      await api.post('/products', {
        ...form,
        unitPrice: Number(form.unitPrice),
      });
      toast.success('Product added successfully');
      setForm({ productName: '', quantitySold: 0, unitPrice: '' });
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({ productName: '', quantitySold: 0, unitPrice: '' });
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-primary mb-4">Add Product</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
          <input
            type="text"
            name="productName"
            value={form.productName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary ${
              errors.productName ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.productName && <p className="text-red-500 text-xs mt-1">{errors.productName}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Sold</label>
          <input
            type="number"
            name="quantitySold"
            value={form.quantitySold}
            onChange={handleChange}
            min="0"
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary ${
              errors.quantitySold ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.quantitySold && <p className="text-red-500 text-xs mt-1">{errors.quantitySold}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price</label>
          <input
            type="number"
            name="unitPrice"
            value={form.unitPrice}
            onChange={handleChange}
            step="0.01"
            min="0.01"
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary ${
              errors.unitPrice ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.unitPrice && <p className="text-red-500 text-xs mt-1">{errors.unitPrice}</p>}
        </div>
      </div>
      <div className="flex gap-3 mt-4">
        <button
          type="submit"
          disabled={submitting}
          className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {submitting && <LoadingSpinner size="sm" text="" />}
          Save Product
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
