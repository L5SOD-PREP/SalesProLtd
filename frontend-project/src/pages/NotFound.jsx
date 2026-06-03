import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-6">Page not found</p>
        <Link
          to="/dashboard"
          className="bg-primary text-white px-6 py-2.5 rounded-lg hover:bg-secondary transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
