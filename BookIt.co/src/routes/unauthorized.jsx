import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/store';

export default function Unauthorized() {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4 text-center">
      <h1 className="text-6xl font-bold text-zinc-900 mb-4">403</h1>
      <h2 className="text-2xl font-semibold text-zinc-700 mb-2">Access Denied</h2>
      <p className="text-zinc-500 mb-8 max-w-md">
        You don't have permission to access this page. Your current role is <strong>{user?.role || 'Guest'}</strong>.
      </p>
      <Link 
        to={user ? "/home" : "/signin"} 
        className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-zinc-800 transition-colors"
      >
        {user ? "Go back home" : "Sign in to continue"}
      </Link>
    </div>
  );
}
