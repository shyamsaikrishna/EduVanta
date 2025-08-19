'use client';

import { useEffect, useState } from 'react';
import { Card } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import Link from 'next/link';

interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  progress: number;
}

interface UserStats {
  totalXp: number;
  rank: number;
  badgesCount: number;
  coursesEnrolled: number;
  coursesCompleted: number;
}

export default function DashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch user's enrolled courses
        const coursesResponse = await axios.get('/courses/enrolled');
        setCourses(coursesResponse.data);

        // Fetch user stats
        const userResponse = await axios.get('/users/me');
        const userData = userResponse.data;

        // Fetch user rank
        const rankResponse = await axios.get(`/gamification/rank/${userData.id}`);
        const rankData = rankResponse.data;

        // Fetch user badges
        const badgesResponse = await axios.get(`/gamification/badges/${userData.id}`);
        const badgesData = badgesResponse.data;

        setStats({
          totalXp: rankData.xp || 0,
          rank: rankData.rank || 0,
          badgesCount: badgesData.length || 0,
          coursesEnrolled: coursesResponse.data.length || 0,
          coursesCompleted: coursesResponse.data.filter((c: Course) => c.progress === 100).length || 0,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your learning progress.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="XP Points" value={stats?.totalXp || 0} icon="✨" />
        <StatCard title="Rank" value={stats?.rank || 0} icon="🏆" />
        <StatCard title="Badges" value={stats?.badgesCount || 0} icon="🥇" />
        <StatCard title="Enrolled" value={stats?.coursesEnrolled || 0} icon="📚" />
        <StatCard title="Completed" value={stats?.coursesCompleted || 0} icon="✅" />
      </div>

      {/* Courses Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Your Courses</h2>
          <Link 
            href="/dashboard/courses" 
            className="text-primary hover:text-primary-dark hover:underline"
          >
            View All
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <h3 className="text-lg font-medium text-gray-900">No courses yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              You haven't enrolled in any courses yet. Explore our catalog to get started.
            </p>
            <div className="mt-6">
              <Link 
                href="/dashboard/courses" 
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center">
        <div className="text-2xl mr-3">{icon}</div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </div>
    </Card>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/dashboard/courses/${course.id}`} className="hover:no-underline">
      <Card className="h-full overflow-hidden hover:shadow-md transition-shadow duration-200">
        {course.imageUrl && (
          <div className="h-40 w-full overflow-hidden">
            <img 
              src={course.imageUrl} 
              alt={course.title} 
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{course.description}</p>
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-primary h-2.5 rounded-full" 
                style={{ width: `${course.progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">{course.progress}% complete</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}