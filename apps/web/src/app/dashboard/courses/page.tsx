'use client';

import { useEffect, useState } from 'react';
import { Card, Button } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import Link from 'next/link';
import { toast } from 'sonner';

interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
  };
  isEnrolled?: boolean;
  progress?: number;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'enrolled', 'not-enrolled'

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Fetch all courses
        const allCoursesResponse = await axios.get('/courses');
        const allCourses = allCoursesResponse.data;

        // Fetch enrolled courses to check enrollment status
        const enrolledCoursesResponse = await axios.get('/courses/enrolled');
        const enrolledCourses = enrolledCoursesResponse.data;
        const enrolledCourseIds = enrolledCourses.map((course: Course) => course.id);

        // Mark courses as enrolled and add progress if applicable
        const coursesWithEnrollmentStatus = allCourses.map((course: Course) => {
          const isEnrolled = enrolledCourseIds.includes(course.id);
          const enrolledCourse = enrolledCourses.find((c: Course) => c.id === course.id);
          
          return {
            ...course,
            isEnrolled,
            progress: isEnrolled ? enrolledCourse.progress : 0
          };
        });

        setCourses(coursesWithEnrollmentStatus);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
        toast.error('Failed to load courses. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleEnroll = async (courseId: string) => {
    try {
      await axios.post(`/courses/${courseId}/enroll`);
      
      // Update the local state to reflect enrollment
      setCourses(courses.map(course => 
        course.id === courseId 
          ? { ...course, isEnrolled: true, progress: 0 } 
          : course
      ));
      
      toast.success('Successfully enrolled in the course!');
    } catch (error) {
      console.error('Failed to enroll:', error);
      toast.error('Failed to enroll in the course. Please try again.');
    }
  };

  const filteredCourses = courses.filter(course => {
    if (filter === 'all') return true;
    if (filter === 'enrolled') return course.isEnrolled;
    if (filter === 'not-enrolled') return !course.isEnrolled;
    return true;
  });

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
      <div>
        <h1 className="text-2xl font-bold">Courses</h1>
        <p className="text-gray-600">Explore our interactive courses and start learning</p>
      </div>

      {/* Filter Controls */}
      <div className="flex space-x-2 pb-4">
        <Button 
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          All Courses
        </Button>
        <Button 
          variant={filter === 'enrolled' ? 'default' : 'outline'}
          onClick={() => setFilter('enrolled')}
        >
          My Courses
        </Button>
        <Button 
          variant={filter === 'not-enrolled' ? 'default' : 'outline'}
          onClick={() => setFilter('not-enrolled')}
        >
          Available Courses
        </Button>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter === 'enrolled' 
              ? "You haven't enrolled in any courses yet." 
              : filter === 'not-enrolled' 
                ? "You're enrolled in all available courses!" 
                : "There are no courses available at the moment."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <CourseCard 
              key={course.id} 
              course={course} 
              onEnroll={() => handleEnroll(course.id)} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CourseCard({ course, onEnroll }: { course: Course; onEnroll: () => void }) {
  return (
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
        
        <p className="text-xs text-gray-500 mb-4">
          Instructor: {course.instructor.firstName} {course.instructor.lastName}
        </p>
        
        {course.isEnrolled ? (
          <div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
              <div 
                className="bg-primary h-2.5 rounded-full" 
                style={{ width: `${course.progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-gray-500">{course.progress}% complete</p>
              <Link 
                href={`/dashboard/courses/${course.id}`}
                className="text-sm text-primary hover:text-primary-dark hover:underline"
              >
                Continue
              </Link>
            </div>
          </div>
        ) : (
          <Button 
            onClick={onEnroll}
            className="w-full"
          >
            Enroll Now
          </Button>
        )}
      </div>
    </Card>
  );
}