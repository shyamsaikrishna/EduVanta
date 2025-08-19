'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';
import QuestionComponent from './components/QuestionTypes';

interface QuizQuestion {
  id: string;
  text: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'CODING_EXERCISE';
  options?: {
    id: string;
    text: string;
  }[];
  codeTemplate?: string;
  language?: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  timeLimit: number; // in minutes
  passingScore: number;
  questions: QuizQuestion[];
}

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const quizId = params.quizId as string;
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [passed, setPassed] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`/courses/${courseId}/quizzes/${quizId}`);
        const quizData = response.data;
        setQuiz(quizData);
        
        // Initialize time remaining
        if (quizData.timeLimit) {
          setTimeRemaining(quizData.timeLimit * 60); // Convert minutes to seconds
        }
      } catch (error) {
        console.error('Failed to fetch quiz:', error);
        toast.error('Failed to load quiz. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuiz();
  }, [courseId, quizId]);

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || quizCompleted) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          // Auto-submit when time runs out
          if (!quizCompleted) {
            handleSubmitQuiz();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, quizCompleted]);

  const handleOptionSelect = (questionId: string, optionId: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleNextQuestion = () => {
    if (!quiz) return;
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quiz) return;
    
    setIsSubmitting(true);
    
    try {
      // Format answers for submission
      const answers = Object.entries(selectedOptions).map(([questionId, optionId]) => ({
        questionId,
        selectedOptionId: optionId
      }));
      
      // Filter out coding exercise questions as they're handled separately
      const nonCodingQuestions = quiz.questions.filter(q => q.type !== 'CODING_EXERCISE');
      const answeredQuestions = Object.keys(selectedOptions).length;
      
      // Check if all non-coding questions are answered
      if (answeredQuestions < nonCodingQuestions.length) {
        toast.error('Please answer all questions before submitting.');
        setIsSubmitting(false);
        return;
      }
      
      const response = await axios.post(`/courses/${courseId}/quizzes/${quizId}/submit`, {
        answers
      });
      
      const result = response.data;
      setScore(result.score);
      setPassed(result.passed);
      setQuizCompleted(true);
      
      // If passed, mark the lesson as completed
      if (result.passed) {
        try {
          await axios.post(`/courses/${courseId}/lessons/quiz/${quizId}/complete`);
        } catch (error) {
          console.error('Failed to mark lesson as complete:', error);
        }
      }
    } catch (error) {
      console.error('Failed to submit quiz:', error);
      toast.error('Failed to submit quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Quiz not found</h2>
        <p className="mt-2 text-gray-600">The quiz you're looking for doesn't exist or you don't have access to it.</p>
        <Button 
          onClick={() => router.push(`/dashboard/courses/${courseId}`)} 
          className="mt-4"
        >
          Back to Course
        </Button>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <Card className="p-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Quiz Results</h2>
          <div className="mb-6">
            <div className="text-5xl font-bold mb-2">{score}%</div>
            <div className={`text-lg font-medium ${passed ? 'text-green-600' : 'text-red-600'}`}>
              {passed ? 'Passed!' : 'Failed'}
            </div>
            <p className="text-gray-600 mt-2">
              {passed 
                ? 'Congratulations! You have successfully passed the quiz.' 
                : `You need ${quiz.passingScore}% to pass. Please try again.`}
            </p>
          </div>
          <div className="flex justify-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => router.push(`/dashboard/courses/${courseId}`)}
            >
              Back to Course
            </Button>
            {!passed && (
              <Button 
                onClick={() => {
                  setQuizCompleted(false);
                  setCurrentQuestionIndex(0);
                  setSelectedOptions({});
                  setScore(null);
                  setPassed(null);
                  if (quiz.timeLimit) {
                    setTimeRemaining(quiz.timeLimit * 60);
                  }
                }}
              >
                Retry Quiz
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const questionProgress = `${currentQuestionIndex + 1}/${quiz.questions.length}`;
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;
  const isAnswered = currentQuestion.type === 'CODING_EXERCISE' || !!selectedOptions[currentQuestion.id];

  return (
    <Card className="p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">{quiz.title}</h2>
        {timeRemaining !== null && (
          <div className={`text-sm font-medium ${timeRemaining < 60 ? 'text-red-600' : 'text-gray-600'}`}>
            Time remaining: {formatTime(timeRemaining)}
          </div>
        )}
      </div>
      
      <div className="mb-4 flex justify-between items-center">
        <div className="text-sm text-gray-600">Question {questionProgress}</div>
        <div className="w-1/2 bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full" 
            style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
          ></div>
        </div>
      </div>
      
      <div className="mb-6">
        <QuestionComponent
          id={currentQuestion.id}
          text={currentQuestion.text}
          type={currentQuestion.type}
          options={currentQuestion.options}
          codeTemplate={currentQuestion.codeTemplate}
          language={currentQuestion.language}
          selectedOption={selectedOptions[currentQuestion.id]}
          onOptionSelect={handleOptionSelect}
        />
      </div>
      
      <div className="flex justify-between pt-4 border-t">
        <Button 
          variant="outline" 
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>
        
        {isLastQuestion ? (
          <Button 
            onClick={handleSubmitQuiz}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        ) : (
          <Button 
            onClick={handleNextQuestion}
            disabled={!isAnswered}
          >
            Next
          </Button>
        )}
      </div>
    </Card>
  );
}