'use client';

import { useState } from 'react';
import { Button } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface CodingExerciseProps {
  questionId: string;
  text: string;
  codeTemplate: string;
  language: string;
}

export default function CodingExercise({
  questionId,
  text,
  codeTemplate,
  language,
}: CodingExerciseProps) {
  const [code, setCode] = useState(codeTemplate || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    output?: string;
    error?: string;
  } | null>(null);

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await axios.post('/quizzes/code/execute', {
        code,
        questionId,
      });

      setResult({
        success: response.data.success,
        output: response.data.output,
        error: response.data.error,
      });

      if (response.data.success) {
        toast.success('Code executed successfully!');
      } else {
        toast.error('Code execution failed. Please check your code.');
      }
    } catch (error) {
      console.error('Failed to execute code:', error);
      toast.error('Failed to execute code. Please try again.');
      setResult({
        success: false,
        error: 'Failed to execute code. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-2">{text}</h3>
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="code-editor" className="font-medium">
              Code Editor ({language})
            </label>
          </div>
          <textarea
            id="code-editor"
            value={code}
            onChange={handleCodeChange}
            className="w-full h-64 p-4 font-mono text-sm bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            spellCheck="false"
          />
        </div>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full md:w-auto"
        >
          {isSubmitting ? 'Running...' : 'Run Code'}
        </Button>
      </div>

      {result && (
        <div
          className={`p-4 rounded-lg shadow ${result.success ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}
        >
          <h4 className="font-medium mb-2">
            {result.success ? 'Success!' : 'Error'}
          </h4>
          <pre className="whitespace-pre-wrap overflow-x-auto p-3 bg-gray-100 dark:bg-gray-800 rounded-md text-sm font-mono">
            {result.success ? result.output : result.error}
          </pre>
        </div>
      )}
    </div>
  );
}