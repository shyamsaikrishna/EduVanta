'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@eduvanta/ui';
import { logoutUser } from '@/lib/api/auth';
import { toast } from 'sonner';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      router.push('/auth/login');
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error('Failed to parse user data:', error);
      router.push('/auth/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken') || '';
      await logoutUser(refreshToken);
      toast.success('Logged out successfully');
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      router.push('/auth/login');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center no-underline">
                <span className="text-2xl font-bold text-primary">EduVanta</span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="flex items-center space-x-3">
                  <div className="text-sm">
                    <span className="block font-medium text-gray-700">
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {user?.role.toLowerCase()}
                    </span>
                  </div>
                  <Button variant="ghost" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar and main content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full md:w-64 shrink-0">
            <nav className="space-y-1 bg-white p-4 rounded-lg shadow-sm">
              <NavLink href="/dashboard" label="Dashboard" />
              <NavLink href="/dashboard/courses" label="Courses" />
              <NavLink href="/dashboard/leaderboard" label="Leaderboard" />
              <NavLink href="/dashboard/badges" label="My Badges" />
              <NavLink href="/dashboard/profile" label="Profile" />
              {user?.role === 'ADMIN' && (
                <>
                  <div className="pt-2 pb-1">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Admin
                    </p>
                  </div>
                  <NavLink href="/dashboard/admin/users" label="Manage Users" />
                  <NavLink href="/dashboard/admin/courses" label="Manage Courses" />
                </>
              )}
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 hover:no-underline"
    >
      {label}
    </Link>
  );
}