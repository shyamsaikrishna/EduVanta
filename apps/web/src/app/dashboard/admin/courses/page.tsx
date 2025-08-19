'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Input } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';
import Link from 'next/link';

interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  published: boolean;
  enrollmentCount: number;
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('/courses/admin');
        setCourses(response.data);
        setFilteredCourses(response.data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
        toast.error('Failed to load courses. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    // Apply filters
    let result = courses;
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(course => 
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        `${course.instructor.firstName} ${course.instructor.lastName}`.toLowerCase().includes(term)
      );
    }
    
    // Filter by status
    if (statusFilter === 'PUBLISHED') {
      result = result.filter(course => course.published);
    } else if (statusFilter === 'DRAFT') {
      result = result.filter(course => !course.published);
    }
    
    setFilteredCourses(result);
  }, [searchTerm, statusFilter, courses]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
  };

  const handleTogglePublish = async (courseId: string, currentStatus: boolean) => {
    try {
      await axios.patch(`/courses/${courseId}`, {
        published: !currentStatus
      });

      // Update courses list
      setCourses(courses.map(course => 
        course.id === courseId 
          ? { ...course, published: !currentStatus } 
          : course
      ));

      toast.success(`Course ${!currentStatus ? 'published' : 'unpublished'} successfully`);
    } catch (error) {
      console.error('Failed to update course status:', error);
      toast.error('Failed to update course status. Please try again.');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/courses/${courseId}`);

      // Update courses list
      setCourses(courses.filter(course => course.id !== courseId));

      toast.success('Course deleted successfully');
    } catch (error) {
      console.error('Failed to delete course:', error);
      toast.error('Failed to delete course. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Manage Courses</h1>
          <p className="text-gray-600">Create, edit and manage course content</p>
        </div>
        <Link 
          href="/dashboard/admin/courses/create"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
          Create Course
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="w-full md:w-1/3">
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full"
            />
          </div>
          <div className="flex space-x-2">
            <Button 
              variant={statusFilter === 'ALL' ? 'default' : 'outline'}
              onClick={() => handleStatusFilterChange('ALL')}
              size="sm"
            >
              All
            </Button>
            <Button 
              variant={statusFilter === 'PUBLISHED' ? 'default' : 'outline'}
              onClick={() => handleStatusFilterChange('PUBLISHED')}
              size="sm"
            >
              Published
            </Button>
            <Button 
              variant={statusFilter === 'DRAFT' ? 'default' : 'outline'}
              onClick={() => handleStatusFilterChange('DRAFT')}
              size="sm"
            >
              Draft
            </Button>
          </div>
        </div>
      </Card>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-gray-500">No courses found</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <CourseCard 
              key={course.id} 
              course={course} 
              onTogglePublish={handleTogglePublish}
              onDelete={handleDeleteCourse}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CourseCard({ 
  course, 
  onTogglePublish, 
  onDelete 
}: { 
  course: Course; 
  onTogglePublish: (id: string, status: boolean) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="h-40 w-full overflow-hidden bg-gray-100">
        {course.imageUrl ? (
          <img 
            src={course.imageUrl} 
            alt={course.title} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <span className="text-gray-400">No image</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${course.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {course.published ? 'Published' : 'Draft'}
          </span>
        </div>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{course.description}</p>
        
        <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
          <span>By: {course.instructor.firstName} {course.instructor.lastName}</span>
          <span>{course.enrollmentCount} enrolled</span>
        </div>
        
        <div className="flex justify-between pt-3 border-t">
          <div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onTogglePublish(course.id, course.published)}
            >
              {course.published ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
          <div className="flex space-x-2">
            <Link 
              href={`/dashboard/admin/courses/edit/${course.id}`}
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-primary-700 bg-primary-50 hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Edit
            </Link>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => onDelete(course.id)}
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}