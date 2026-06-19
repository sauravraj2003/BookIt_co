import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4 text-center">
      <h1 className="text-6xl font-bold text-zinc-900 mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-zinc-700 mb-2">Page Not Found</h2>
      <p className="text-zinc-500 mb-8 max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link 
        to="/home" 
        className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-zinc-800 transition-colors"
      >
        Go back home
      </Link>
    </div>
  );
}
