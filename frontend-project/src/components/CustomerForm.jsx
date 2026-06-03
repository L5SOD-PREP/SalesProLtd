import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

export default function CustomerForm({ onSuccess }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    telephone: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required';
    if (!form.telephone.trim()) errs.telephone = 'Telephone is required';
    if (!form.address.trim()) errs.address = 'Address is required';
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
      await api.post('/customers', form);
      toast.success('Customer added successfully');
      setForm({ firstName: '', lastName: '', telephone: '', address: '' });
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add customer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({ firstName: '', lastName: '', telephone: '', address: '' });
    setErrors({});
  };

  const fields = [
    { name: 'firstName', label: 'First Name', type: 'text' },
    { name: 'lastName', label: 'Last Name', type: 'text' },
    { name: 'telephone', label: 'Telephone', type: 'text' },
    { name: 'address', label: 'Address', type: 'text' },
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-primary mb-4">Add Customer</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
            <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary ${
                errors[f.name] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors[f.name] && <p className="text-red-500 text-xs mt-1">{errors[f.name]}</p>}
          </div>
        ))}
      </div>
      <div className="flex gap-3 mt-4">
        <button
          type="submit"
          disabled={submitting}
          className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {submitting && <LoadingSpinner size="sm" text="" />}
          Save Customer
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
