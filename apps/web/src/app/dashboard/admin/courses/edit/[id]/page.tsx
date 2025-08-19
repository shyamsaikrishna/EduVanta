'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Input } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface CourseSection {
  id: string;
  title: string;
  order: number;
}

interface CourseLesson {
  id: string;
  title: string;
  content: string;
  type: 'TEXT' | 'VIDEO' | 'QUIZ';
  videoUrl?: string;
  quizId?: string;
  order: number;
  sectionId: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  published: boolean;
  sections: CourseSection[];
}

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Record<string, CourseLesson[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [isAddingSectionMode, setIsAddingSectionMode] = useState(false);
  const [isEditingSectionMode, setIsEditingSectionMode] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState('');
  
  // Course details form
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    published: false,
  });

  // Lesson form
  const [lessonForm, setLessonForm] = useState({
    id: '',
    title: '',
    content: '',
    type: 'TEXT' as 'TEXT' | 'VIDEO' | 'QUIZ',
    videoUrl: '',
    order: 0,
    sectionId: '',
    isEditing: false,
  });

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        // Fetch course details
        const response = await axios.get(`/courses/${courseId}/admin`);
        const courseData = response.data;
        setCourse(courseData);
        
        // Set form data
        setFormData({
          title: courseData.title,
          description: courseData.description,
          imageUrl: courseData.imageUrl || '',
          published: courseData.published,
        });

        // Set active section if available
        if (courseData.sections.length > 0) {
          setActiveSectionId(courseData.sections[0].id);
        }

        // Fetch lessons for each section
        const lessonsMap: Record<string, CourseLesson[]> = {};
        for (const section of courseData.sections) {
          const lessonsResponse = await axios.get(`/courses/${courseId}/sections/${section.id}/lessons`);
          lessonsMap[section.id] = lessonsResponse.data;
        }
        setLessons(lessonsMap);
      } catch (error) {
        console.error('Failed to fetch course details:', error);
        toast.error('Failed to load course details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();
  }, [courseId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleLessonInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLessonForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveCourseDetails = async () => {
    if (!course) return;
    setIsSaving(true);

    try {
      // Update course details
      await axios.patch(`/courses/${courseId}`, {
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl || null,
        published: formData.published,
      });

      // Update local state
      setCourse(prev => {
        if (!prev) return null;
        return {
          ...prev,
          title: formData.title,
          description: formData.description,
          imageUrl: formData.imageUrl || null,
          published: formData.published,
        };
      });

      toast.success('Course details updated successfully');
    } catch (error) {
      console.error('Failed to update course details:', error);
      toast.error('Failed to update course details. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSection = async () => {
    if (!newSectionTitle.trim()) {
      toast.error('Section title is required');
      return;
    }

    try {
      // Calculate new section order
      const order = course?.sections.length || 0;
      
      // Create new section
      const response = await axios.post(`/courses/${courseId}/sections`, {
        title: newSectionTitle,
        order,
      });

      const newSection = response.data;

      // Update local state
      setCourse(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sections: [...prev.sections, newSection],
        };
      });

      // Initialize empty lessons array for this section
      setLessons(prev => ({
        ...prev,
        [newSection.id]: [],
      }));

      // Set this as active section
      setActiveSectionId(newSection.id);
      
      // Reset form
      setNewSectionTitle('');
      setIsAddingSectionMode(false);
      
      toast.success('Section added successfully');
    } catch (error) {
      console.error('Failed to add section:', error);
      toast.error('Failed to add section. Please try again.');
    }
  };

  const handleUpdateSection = async () => {
    if (!editingSectionId || !editingSectionTitle.trim()) {
      toast.error('Section title is required');
      return;
    }

    try {
      // Update section
      await axios.patch(`/courses/${courseId}/sections/${editingSectionId}`, {
        title: editingSectionTitle,
      });

      // Update local state
      setCourse(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sections: prev.sections.map(section => 
            section.id === editingSectionId 
              ? { ...section, title: editingSectionTitle } 
              : section
          ),
        };
      });

      // Reset form
      setEditingSectionId(null);
      setEditingSectionTitle('');
      setIsEditingSectionMode(false);
      
      toast.success('Section updated successfully');
    } catch (error) {
      console.error('Failed to update section:', error);
      toast.error('Failed to update section. Please try again.');
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm('Are you sure you want to delete this section? All lessons in this section will also be deleted.')) {
      return;
    }

    try {
      // Delete section
      await axios.delete(`/courses/${courseId}/sections/${sectionId}`);

      // Update local state
      setCourse(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sections: prev.sections.filter(section => section.id !== sectionId),
        };
      });

      // Remove lessons for this section
      setLessons(prev => {
        const newLessons = { ...prev };
        delete newLessons[sectionId];
        return newLessons;
      });

      // Set new active section if needed
      if (activeSectionId === sectionId) {
        const remainingSections = course?.sections.filter(section => section.id !== sectionId) || [];
        if (remainingSections.length > 0) {
          setActiveSectionId(remainingSections[0].id);
        } else {
          setActiveSectionId(null);
        }
      }
      
      toast.success('Section deleted successfully');
    } catch (error) {
      console.error('Failed to delete section:', error);
      toast.error('Failed to delete section. Please try again.');
    }
  };

  const handleAddLesson = () => {
    if (!activeSectionId) return;
    
    // Reset lesson form for adding new lesson
    setLessonForm({
      id: '',
      title: '',
      content: '',
      type: 'TEXT',
      videoUrl: '',
      order: lessons[activeSectionId]?.length || 0,
      sectionId: activeSectionId,
      isEditing: true,
    });
  };

  const handleEditLesson = (lesson: CourseLesson) => {
    setLessonForm({
      id: lesson.id,
      title: lesson.title,
      content: lesson.content,
      type: lesson.type,
      videoUrl: lesson.videoUrl || '',
      order: lesson.order,
      sectionId: lesson.sectionId,
      isEditing: true,
    });
  };

  const handleSaveLesson = async () => {
    if (!lessonForm.title.trim()) {
      toast.error('Lesson title is required');
      return;
    }

    if (lessonForm.type === 'VIDEO' && !lessonForm.videoUrl.trim()) {
      toast.error('Video URL is required for video lessons');
      return;
    }

    try {
      let savedLesson;
      
      if (lessonForm.id) {
        // Update existing lesson
        const response = await axios.patch(`/courses/${courseId}/lessons/${lessonForm.id}`, {
          title: lessonForm.title,
          content: lessonForm.content,
          type: lessonForm.type,
          videoUrl: lessonForm.type === 'VIDEO' ? lessonForm.videoUrl : null,
        });
        savedLesson = response.data;
      } else {
        // Create new lesson
        const response = await axios.post(`/courses/${courseId}/sections/${lessonForm.sectionId}/lessons`, {
          title: lessonForm.title,
          content: lessonForm.content,
          type: lessonForm.type,
          videoUrl: lessonForm.type === 'VIDEO' ? lessonForm.videoUrl : null,
          order: lessonForm.order,
        });
        savedLesson = response.data;
      }

      // Update local state
      setLessons(prev => {
        const sectionLessons = [...(prev[lessonForm.sectionId] || [])];
        
        if (lessonForm.id) {
          // Update existing lesson
          const index = sectionLessons.findIndex(l => l.id === lessonForm.id);
          if (index !== -1) {
            sectionLessons[index] = savedLesson;
          }
        } else {
          // Add new lesson
          sectionLessons.push(savedLesson);
        }
        
        return {
          ...prev,
          [lessonForm.sectionId]: sectionLessons,
        };
      });

      // Reset form
      setLessonForm({
        id: '',
        title: '',
        content: '',
        type: 'TEXT',
        videoUrl: '',
        order: 0,
        sectionId: '',
        isEditing: false,
      });
      
      toast.success(`Lesson ${lessonForm.id ? 'updated' : 'added'} successfully`);
    } catch (error) {
      console.error('Failed to save lesson:', error);
      toast.error('Failed to save lesson. Please try again.');
    }
  };

  const handleDeleteLesson = async (lessonId: string, sectionId: string) => {
    if (!confirm('Are you sure you want to delete this lesson?')) {
      return;
    }

    try {
      // Delete lesson
      await axios.delete(`/courses/${courseId}/lessons/${lessonId}`);

      // Update local state
      setLessons(prev => {
        const sectionLessons = prev[sectionId].filter(lesson => lesson.id !== lessonId);
        return {
          ...prev,
          [sectionId]: sectionLessons,
        };
      });
      
      toast.success('Lesson deleted successfully');
    } catch (error) {
      console.error('Failed to delete lesson:', error);
      toast.error('Failed to delete lesson. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Course not found</h2>
        <p className="mt-2 text-gray-600">The course you're trying to edit doesn't exist or you don't have access to it.</p>
        <Button 
          onClick={() => router.push('/dashboard/admin/courses')} 
          className="mt-4"
        >
          Back to Courses
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Edit Course</h1>
          <p className="text-gray-600">{course.title}</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => router.push('/dashboard/admin/courses')}
        >
          Back to Courses
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            Course Details
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'content' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            Content
          </button>
        </nav>
      </div>

      {/* Course Details Tab */}
      {activeTab === 'details' && (
        <Card className="p-6">
          <form className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Course Title *
              </label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter course title"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full rounded-md border border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                placeholder="Enter course description"
                required
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
                Image URL
              </label>
              <Input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter a URL for the course cover image (optional)
              </p>
            </div>

            <div className="flex items-center">
              <input
                id="published"
                name="published"
                type="checkbox"
                checked={formData.published}
                onChange={handleInputChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="published" className="ml-2 block text-sm text-gray-900">
                Published
              </label>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleSaveCourseDetails}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Course Content Tab */}
      {activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sections Sidebar */}
          <div className="lg:col-span-1">
            <Card className="overflow-hidden">
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="font-medium">Course Sections</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsAddingSectionMode(true)}
                >
                  Add Section
                </Button>
              </div>
              
              {isAddingSectionMode && (
                <div className="p-4 border-b bg-gray-50">
                  <Input
                    placeholder="Section title"
                    value={newSectionTitle}
                    onChange={(e) => setNewSectionTitle(e.target.value)}
                    className="mb-2"
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setIsAddingSectionMode(false);
                        setNewSectionTitle('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      size="sm"
                      onClick={handleAddSection}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="divide-y">
                {course.sections.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No sections yet. Add a section to get started.
                  </div>
                ) : (
                  course.sections.map((section) => (
                    <div key={section.id} className="p-0">
                      {isEditingSectionMode && editingSectionId === section.id ? (
                        <div className="p-4 bg-gray-50">
                          <Input
                            value={editingSectionTitle}
                            onChange={(e) => setEditingSectionTitle(e.target.value)}
                            className="mb-2"
                          />
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setIsEditingSectionMode(false);
                                setEditingSectionId(null);
                                setEditingSectionTitle('');
                              }}
                            >
                              Cancel
                            </Button>
                            <Button 
                              size="sm"
                              onClick={handleUpdateSection}
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center p-3">
                          <button
                            onClick={() => setActiveSectionId(section.id)}
                            className={`flex-grow text-left font-medium ${activeSectionId === section.id ? 'text-primary' : ''}`}
                          >
                            {section.title}
                          </button>
                          <div className="flex space-x-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                setIsEditingSectionMode(true);
                                setEditingSectionId(section.id);
                                setEditingSectionTitle(section.title);
                              }}
                            >
                              Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteSection(section.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      {activeSectionId === section.id && (
                        <div className="bg-gray-50 p-3">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-500">Lessons</span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={handleAddLesson}
                            >
                              Add Lesson
                            </Button>
                          </div>
                          <div className="space-y-1">
                            {lessons[section.id]?.length === 0 ? (
                              <p className="text-sm text-gray-500 text-center py-2">No lessons yet</p>
                            ) : (
                              lessons[section.id]?.map((lesson) => (
                                <div 
                                  key={lesson.id} 
                                  className="flex justify-between items-center p-2 text-sm rounded hover:bg-gray-100"
                                >
                                  <span>{lesson.title}</span>
                                  <div className="flex space-x-1">
                                    <button 
                                      onClick={() => handleEditLesson(lesson)}
                                      className="text-xs text-blue-600 hover:text-blue-800"
                                    >
                                      Edit
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteLesson(lesson.id, section.id)}
                                      className="text-xs text-red-600 hover:text-red-800"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Lesson Editor */}
          <div className="lg:col-span-2">
            {lessonForm.isEditing ? (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">
                  {lessonForm.id ? 'Edit Lesson' : 'Add New Lesson'}
                </h3>
                <form className="space-y-4">
                  <div>
                    <label htmlFor="lessonTitle" className="block text-sm font-medium text-gray-700 mb-1">
                      Lesson Title *
                    </label>
                    <Input
                      id="lessonTitle"
                      name="title"
                      value={lessonForm.title}
                      onChange={handleLessonInputChange}
                      placeholder="Enter lesson title"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="lessonType" className="block text-sm font-medium text-gray-700 mb-1">
                      Lesson Type *
                    </label>
                    <select
                      id="lessonType"
                      name="type"
                      value={lessonForm.type}
                      onChange={handleLessonInputChange}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                    >
                      <option value="TEXT">Text</option>
                      <option value="VIDEO">Video</option>
                      <option value="QUIZ">Quiz</option>
                    </select>
                  </div>

                  {lessonForm.type === 'VIDEO' && (
                    <div>
                      <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700 mb-1">
                        Video URL *
                      </label>
                      <Input
                        id="videoUrl"
                        name="videoUrl"
                        type="url"
                        value={lessonForm.videoUrl}
                        onChange={handleLessonInputChange}
                        placeholder="https://www.youtube.com/embed/video-id"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Enter a YouTube embed URL (e.g., https://www.youtube.com/embed/video-id)
                      </p>
                    </div>
                  )}

                  {lessonForm.type === 'QUIZ' && (
                    <div className="bg-yellow-50 p-4 rounded-md">
                      <p className="text-sm text-yellow-800">
                        After saving this lesson, you'll be able to create quiz questions from the course view page.
                      </p>
                    </div>
                  )}

                  <div>
                    <label htmlFor="lessonContent" className="block text-sm font-medium text-gray-700 mb-1">
                      Content
                    </label>
                    <textarea
                      id="lessonContent"
                      name="content"
                      value={lessonForm.content}
                      onChange={handleLessonInputChange}
                      rows={8}
                      className="w-full rounded-md border border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                      placeholder={lessonForm.type === 'TEXT' ? 'Enter lesson content (supports HTML)' : 'Enter additional notes (optional)'}
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setLessonForm({
                          id: '',
                          title: '',
                          content: '',
                          type: 'TEXT',
                          videoUrl: '',
                          order: 0,
                          sectionId: '',
                          isEditing: false,
                        });
                      }}
                      type="button"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSaveLesson}
                      type="button"
                    >
                      Save Lesson
                    </Button>
                  </div>
                </form>
              </Card>
            ) : (
              <Card className="p-6 text-center">
                <p className="text-gray-500">
                  {course.sections.length === 0 
                    ? 'Add a section first, then you can add lessons to it.' 
                    : 'Select a lesson to edit or click "Add Lesson" to create a new one.'}
                </p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}