'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface CourseSection {
  id: string;
  title: string;
  order: number;
  lessons: CourseLessonWithProgress[];
}

interface CourseLesson {
  id: string;
  title: string;
  order: number;
  content: string;
  type: 'TEXT' | 'VIDEO' | 'QUIZ';
  videoUrl?: string;
  quizId?: string;
}

interface CourseLessonWithProgress extends CourseLesson {
  completed: boolean;
}

interface CourseWithProgress {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
  };
  progress: number;
  sections: CourseSection[];
}

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  
  const [course, setCourse] = useState<CourseWithProgress | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<CourseLessonWithProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        // Fetch course details with sections and lessons
        const response = await axios.get(`/courses/${courseId}/progress`);
        const courseData = response.data;
        
        setCourse(courseData);
        
        // Set initial active section and lesson
        if (courseData.sections.length > 0) {
          const firstSection = courseData.sections[0];
          setActiveSection(firstSection.id);
          
          if (firstSection.lessons.length > 0) {
            // Find the first incomplete lesson or use the first lesson
            const firstIncompleteLesson = firstSection.lessons.find(lesson => !lesson.completed);
            setActiveLesson(firstIncompleteLesson || firstSection.lessons[0]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch course details:', error);
        toast.error('Failed to load course details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();
  }, [courseId]);

  const handleLessonSelect = (lesson: CourseLessonWithProgress) => {
    setActiveLesson(lesson);
  };

  const handleSectionSelect = (sectionId: string) => {
    setActiveSection(sectionId);
    const section = course?.sections.find(s => s.id === sectionId);
    if (section && section.lessons.length > 0) {
      setActiveLesson(section.lessons[0]);
    }
  };

  const markLessonComplete = async () => {
    if (!activeLesson) return;
    
    try {
      await axios.post(`/courses/${courseId}/lessons/${activeLesson.id}/complete`);
      
      // Update local state
      setCourse(prevCourse => {
        if (!prevCourse) return null;
        
        const updatedSections = prevCourse.sections.map(section => {
          if (section.id === activeSection) {
            const updatedLessons = section.lessons.map(lesson => 
              lesson.id === activeLesson.id 
                ? { ...lesson, completed: true } 
                : lesson
            );
            return { ...section, lessons: updatedLessons };
          }
          return section;
        });
        
        // Calculate new progress percentage
        const allLessons = updatedSections.flatMap(section => section.lessons);
        const completedLessons = allLessons.filter(lesson => lesson.completed);
        const newProgress = Math.round((completedLessons.length / allLessons.length) * 100);
        
        return {
          ...prevCourse,
          sections: updatedSections,
          progress: newProgress
        };
      });
      
      toast.success('Lesson completed!');
      
      // Move to next lesson if available
      if (course && activeSection) {
        const currentSection = course.sections.find(s => s.id === activeSection);
        if (currentSection) {
          const currentLessonIndex = currentSection.lessons.findIndex(l => l.id === activeLesson.id);
          
          // If there's a next lesson in this section
          if (currentLessonIndex < currentSection.lessons.length - 1) {
            setActiveLesson(currentSection.lessons[currentLessonIndex + 1]);
          } else {
            // Try to move to the first lesson of the next section
            const currentSectionIndex = course.sections.findIndex(s => s.id === activeSection);
            if (currentSectionIndex < course.sections.length - 1) {
              const nextSection = course.sections[currentSectionIndex + 1];
              setActiveSection(nextSection.id);
              if (nextSection.lessons.length > 0) {
                setActiveLesson(nextSection.lessons[0]);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to mark lesson as complete:', error);
      toast.error('Failed to update progress. Please try again.');
    }
  };

  const startQuiz = () => {
    if (activeLesson?.quizId) {
      router.push(`/dashboard/courses/${courseId}/quiz/${activeLesson.quizId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading course content...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Course not found</h2>
        <p className="mt-2 text-gray-600">The course you're looking for doesn't exist or you don't have access to it.</p>
        <Button 
          onClick={() => router.push('/dashboard/courses')} 
          className="mt-4"
        >
          Back to Courses
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <div>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{course.title}</h1>
            <p className="text-gray-600">{course.description}</p>
            <p className="text-sm text-gray-500 mt-1">
              Instructor: {course.instructor.firstName} {course.instructor.lastName}
            </p>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              {course.progress}% Complete
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
          <div 
            className="bg-primary h-2.5 rounded-full" 
            style={{ width: `${course.progress}%` }}
          ></div>
        </div>
      </div>

      {/* Course Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar - Course Structure */}
        <div className="lg:col-span-1">
          <Card className="overflow-hidden">
            <div className="p-4 bg-gray-50 border-b">
              <h3 className="font-medium">Course Content</h3>
            </div>
            <div className="divide-y">
              {course.sections.map((section) => (
                <div key={section.id} className="p-0">
                  <button
                    onClick={() => handleSectionSelect(section.id)}
                    className={`w-full text-left p-3 font-medium ${activeSection === section.id ? 'bg-primary-50 text-primary-700' : ''}`}
                  >
                    {section.title}
                  </button>
                  
                  {activeSection === section.id && (
                    <div className="pl-6 pr-3 pb-3 space-y-1">
                      {section.lessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          onClick={() => handleLessonSelect(lesson)}
                          className={`w-full text-left p-2 text-sm rounded ${activeLesson?.id === lesson.id ? 'bg-gray-100' : ''} ${lesson.completed ? 'text-green-600' : ''}`}
                        >
                          <div className="flex items-center">
                            <span className="mr-2">
                              {lesson.completed ? '✓' : '○'}
                            </span>
                            {lesson.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Main Content - Lesson */}
        <div className="lg:col-span-2">
          {activeLesson ? (
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{activeLesson.title}</h2>
              
              {activeLesson.type === 'VIDEO' && activeLesson.videoUrl && (
                <div className="aspect-w-16 aspect-h-9 mb-4">
                  <iframe 
                    src={activeLesson.videoUrl} 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                    className="w-full h-64 rounded-lg"
                  ></iframe>
                </div>
              )}
              
              {activeLesson.type === 'TEXT' && (
                <div className="prose max-w-none mb-6" dangerouslySetInnerHTML={{ __html: activeLesson.content }}></div>
              )}
              
              {activeLesson.type === 'QUIZ' && (
                <div className="mb-6">
                  <p className="mb-4">This lesson contains a quiz to test your knowledge.</p>
                  <Button onClick={startQuiz}>Start Quiz</Button>
                </div>
              )}
              
              <div className="flex justify-between mt-6 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => router.push('/dashboard/courses')}
                >
                  Back to Courses
                </Button>
                
                {!activeLesson.completed && (
                  <Button onClick={markLessonComplete}>
                    Mark as Complete
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center">
              <p>Select a lesson from the course content to begin.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}