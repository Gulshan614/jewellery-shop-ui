import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ShieldAlert, SearchX } from 'lucide-react';

function StatusPage({ icon, title, message }: { icon: ReactNode; title: string; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 text-stone-300">{icon}</div>
      <h1 className="text-xl font-semibold text-stone-900">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-stone-500">{message}</p>
      <Link to="/" className="mt-6 text-sm font-medium text-brand-700 hover:underline">
        Go to the dashboard
      </Link>
    </div>
  );
}

export function ForbiddenPage() {
  return (
    <StatusPage
      icon={<ShieldAlert size={48} />}
      title="Not allowed"
      message="Your role does not have access to this page. Ask an administrator if you need it."
    />
  );
}

export function NotFoundPage() {
  return (
    <StatusPage
      icon={<SearchX size={48} />}
      title="Page not found"
      message="The page you are looking for does not exist or was moved."
    />
  );
}
