import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center text-center px-4">
      <p className="text-7xl font-extrabold text-racing-red mb-2">404</p>
      <h1 className="text-2xl font-bold text-obsidian mb-2">Page not found</h1>
      <p className="text-sm text-soft-gray mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
