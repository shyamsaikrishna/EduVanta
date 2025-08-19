'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Input } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface QuizQuestion {
  id: string;
  text: string; // Changed from 'question' to match backend API
  options: {
    id: string;
    text: string;
  }[];
  correctOption: number;
  order: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  timeLimit: number;
  passingScore: number;
  questions: QuizQuestion[];
  lessonId: string;
}

export default function QuizEditorPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const quizId = params.quizId as string;
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Quiz settings form
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    timeLimit: 10,
    passingScore: 70,
  });

  // Question form
  const [questionForm, setQuestionForm] = useState({
    id: '',
    text: '', // Changed from 'question' to match backend API
    options: [
      { id: '', text: '' },
      { id: '', text: '' },
      { id: '', text: '' },
      { id: '', text: '' }
    ],
    correctOption: 0,
    order: 0,
    isEditing: false,
  });

  useEffect(() => {
    const fetchQuizDetails = async () => {
      try {
        // Fetch quiz details
        const response = await axios.get(`/courses/${courseId}/quizzes/${quizId}`);
        const quizData = response.data;
        setQuiz(quizData);
        
        // Set form data
        setQuizForm({
          title: quizData.title,
          description: quizData.description || '',
          timeLimit: quizData.timeLimit || 10,
          passingScore: quizData.passingScore || 70,
        });
      } catch (error) {
        console.error('Failed to fetch quiz details:', error);
        toast.error('Failed to load quiz details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizDetails();
  }, [courseId, quizId]);

  const handleQuizInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setQuizForm(prev => ({
      ...prev,
      [name]: name === 'timeLimit' || name === 'passingScore' ? parseInt(value) || 0 : value,
    }));
  };

  const handleQuestionInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, optionIndex?: number) => {
    const { name, value } = e.target;
    
    if (name === 'option' && optionIndex !== undefined) {
      setQuestionForm(prev => {
        const newOptions = [...prev.options];
        // Update the text property of the option at the specified index
        newOptions[optionIndex] = {
          ...newOptions[optionIndex],
          text: value,
          // Generate a temporary ID if it doesn't exist
          id: newOptions[optionIndex].id || `temp-${optionIndex}`
        };
        return {
          ...prev,
          options: newOptions,
        };
      });
    } else {
      setQuestionForm(prev => ({
        ...prev,
        [name]: name === 'correctOption' ? parseInt(value) : value,
      }));
    }
  };

  const handleSaveQuizSettings = async () => {
    if (!quiz) return;
    setIsSaving(true);

    try {
      // Update quiz settings
      await axios.patch(`/courses/${courseId}/quizzes/${quizId}`, {
        title: quizForm.title,
        description: quizForm.description,
        timeLimit: quizForm.timeLimit,
        passingScore: quizForm.passingScore,
      });

      // Update local state
      setQuiz(prev => {
        if (!prev) return null;
        return {
          ...prev,
          title: quizForm.title,
          description: quizForm.description,
          timeLimit: quizForm.timeLimit,
          passingScore: quizForm.passingScore,
        };
      });

      toast.success('Quiz settings updated successfully');
    } catch (error) {
      console.error('Failed to update quiz settings:', error);
      toast.error('Failed to update quiz settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddQuestion = () => {
    // Reset question form for adding new question
    setQuestionForm({
      id: '',
      text: '',
      options: [
        { id: 'temp-0', text: '' },
        { id: 'temp-1', text: '' },
        { id: 'temp-2', text: '' },
        { id: 'temp-3', text: '' }
      ],
      correctOption: 0,
      order: quiz?.questions.length || 0,
      isEditing: true,
    });
  };

  const handleEditQuestion = (question: QuizQuestion) => {
    setQuestionForm({
      id: question.id,
      text: question.text,
      options: [...question.options],
      correctOption: question.correctOption,
      order: question.order,
      isEditing: true,
    });
  };

  const handleSaveQuestion = async () => {
    if (!questionForm.text.trim()) {
      toast.error('Question text is required');
      return;
    }

    // Validate options
    const emptyOptions = questionForm.options.filter(option => !option.text.trim()).length;
    if (emptyOptions > 0) {
      toast.error('All options must have content');
      return;
    }

    try {
      let savedQuestion;
      
      if (questionForm.id) {
        // Update existing question
        const response = await axios.patch(`/courses/${courseId}/quizzes/${quizId}/questions/${questionForm.id}`, {
          text: questionForm.text,
          options: questionForm.options,
          correctOption: questionForm.correctOption,
        });
        savedQuestion = response.data;
      } else {
        // Create new question
        const response = await axios.post(`/courses/${courseId}/quizzes/${quizId}/questions`, {
          text: questionForm.text,
          options: questionForm.options,
          correctOption: questionForm.correctOption,
          order: questionForm.order,
        });
        savedQuestion = response.data;
      }

      // Update local state
      setQuiz(prev => {
        if (!prev) return null;
        
        let updatedQuestions;
        if (questionForm.id) {
          // Update existing question
          updatedQuestions = prev.questions.map(q => 
            q.id === questionForm.id ? savedQuestion : q
          );
        } else {
          // Add new question
          updatedQuestions = [...prev.questions, savedQuestion];
        }
        
        return {
          ...prev,
          questions: updatedQuestions,
        };
      });

      // Reset form
      setQuestionForm({
        id: '',
        text: '',
        options: [
          { id: 'temp-0', text: '' },
          { id: 'temp-1', text: '' },
          { id: 'temp-2', text: '' },
          { id: 'temp-3', text: '' }
        ],
        correctOption: 0,
        order: 0,
        isEditing: false,
      });
      
      toast.success(`Question ${questionForm.id ? 'updated' : 'added'} successfully`);
    } catch (error) {
      console.error('Failed to save question:', error);
      toast.error('Failed to save question. Please try again.');
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) {
      return;
    }

    try {
      // Delete question
      await axios.delete(`/courses/${courseId}/quizzes/${quizId}/questions/${questionId}`);

      // Update local state
      setQuiz(prev => {
        if (!prev) return null;
        return {
          ...prev,
          questions: prev.questions.filter(q => q.id !== questionId),
        };
      });
      
      toast.success('Question deleted successfully');
    } catch (error) {
      console.error('Failed to delete question:', error);
      toast.error('Failed to delete question. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading quiz details...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Quiz not found</h2>
        <p className="mt-2 text-gray-600">The quiz you're trying to edit doesn't exist or you don't have access to it.</p>
        <Button 
          onClick={() => router.push(`/dashboard/admin/courses/edit/${courseId}`)} 
          className="mt-4"
        >
          Back to Course Editor
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Edit Quiz</h1>
          <p className="text-gray-600">{quiz.title}</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => router.push(`/dashboard/admin/courses/edit/${courseId}`)}
        >
          Back to Course Editor
        </Button>
      </div>

      {/* Quiz Settings */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Quiz Settings</h2>
        <form className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Quiz Title *
            </label>
            <Input
              id="title"
              name="title"
              value={quizForm.title}
              onChange={handleQuizInputChange}
              placeholder="Enter quiz title"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={quizForm.description}
              onChange={handleQuizInputChange}
              rows={3}
              className="w-full rounded-md border border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              placeholder="Enter quiz description (optional)"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="timeLimit" className="block text-sm font-medium text-gray-700 mb-1">
                Time Limit (minutes) *
              </label>
              <Input
                id="timeLimit"
                name="timeLimit"
                type="number"
                min="1"
                max="120"
                value={quizForm.timeLimit.toString()}
                onChange={handleQuizInputChange}
                required
              />
            </div>

            <div>
              <label htmlFor="passingScore" className="block text-sm font-medium text-gray-700 mb-1">
                Passing Score (%) *
              </label>
              <Input
                id="passingScore"
                name="passingScore"
                type="number"
                min="1"
                max="100"
                value={quizForm.passingScore.toString()}
                onChange={handleQuizInputChange}
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              onClick={handleSaveQuizSettings}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Questions Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Questions</h2>
          <Button onClick={handleAddQuestion}>
            Add Question
          </Button>
        </div>

        {/* Question Editor */}
        {questionForm.isEditing && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">
              {questionForm.id ? 'Edit Question' : 'Add New Question'}
            </h3>
            <form className="space-y-4">
              <div>
                <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-1">
                  Question Text *
                </label>
                <textarea
                  id="text"
                  name="text"
                  value={questionForm.text}
                  onChange={handleQuestionInputChange}
                  rows={2}
                  className="w-full rounded-md border border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                  placeholder="Enter question text"
                  required
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Options *
                </label>
                {questionForm.options.map((option, index) => (
                  <div key={option.id || index} className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="correctOption"
                      value={index}
                      checked={questionForm.correctOption === index}
                      onChange={(e) => handleQuestionInputChange(e)}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                    />
                    <Input
                      name="option"
                      value={option.text}
                      onChange={(e) => handleQuestionInputChange(e, index)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-grow"
                      required
                    />
                  </div>
                ))}
                <p className="text-sm text-gray-500">
                  Select the radio button next to the correct answer.
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setQuestionForm({
                      id: '',
                      text: '',
                      options: [
                        { id: 'temp-0', text: '' },
                        { id: 'temp-1', text: '' },
                        { id: 'temp-2', text: '' },
                        { id: 'temp-3', text: '' }
                      ],
                      correctOption: 0,
                      order: 0,
                      isEditing: false,
                    });
                  }}
                  type="button"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSaveQuestion}
                  type="button"
                >
                  Save Question
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Questions List */}
        {quiz.questions.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-gray-500">No questions yet. Add questions to complete your quiz.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {quiz.questions
              .sort((a, b) => a.order - b.order)
              .map((question, index) => (
                <Card key={question.id} className="p-6">
                  <div className="flex justify-between">
                    <h3 className="font-medium">Question {index + 1}</h3>
                    <div className="space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditQuestion(question)}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteQuestion(question.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  <p className="mt-2">{question.text}</p>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optIndex) => (
                      <div 
                        key={option.id || optIndex} 
                        className={`p-2 rounded ${optIndex === question.correctOption ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}
                      >
                        <div className="flex items-start">
                          <span className="mr-2">{String.fromCharCode(65 + optIndex)}.</span>
                          <span>{option.text}</span>
                          {optIndex === question.correctOption && (
                            <span className="ml-2 text-green-600 text-sm">(Correct)</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}