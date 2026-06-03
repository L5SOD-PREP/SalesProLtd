import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiUser } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Username is required';
    if (!form.password.trim()) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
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
      await login(form.username, form.password);
      toast.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full overflow-hidden">
        <div className="bg-primary p-6 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <FiLock className="text-white" size={28} />
          </div>
          <h1 className="text-white text-2xl font-bold">SRMS</h1>
          <p className="text-blue-200 text-sm mt-1">SalesPro Ltd - Huye, Rwanda</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-secondary ${
              errors.username ? 'border-red-500' : 'border-gray-300'
            }`}>
              <span className="px-3 text-gray-400"><FiUser /></span>
              <input
                type="text"
                value={form.username}
                onChange={(e) => { setForm({ ...form, username: e.target.value }); setErrors({ ...errors, username: '' }); }}
                className="w-full px-3 py-2.5 outline-none"
                placeholder="Enter username"
              />
            </div>
            {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-secondary ${
              errors.password ? 'border-red-500' : 'border-gray-300'
            }`}>
              <span className="px-3 text-gray-400"><FiLock /></span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: '' }); }}
                className="w-full px-3 py-2.5 outline-none"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-white py-2.5 rounded-lg hover:bg-secondary transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting && <LoadingSpinner size="sm" text="" />}
            Sign In
          </button>
        </form>

        <div className="px-6 pb-4 text-center">
          <p className="text-xs text-gray-400">
            Sales Record Management System &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
