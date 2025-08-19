'use client';

import { useState } from 'react';
import { Button, Input, Select, Textarea } from '@eduvanta/ui';

interface CodingExerciseFormProps {
  initialData?: {
    text: string;
    codeTemplate: string;
    language: string;
    testCases: string;
    expectedOutput: string;
  };
  onSubmit: (data: {
    text: string;
    type: string;
    codeTemplate: string;
    language: string;
    testCases: string;
    expectedOutput: string;
  }) => void;
}

export default function CodingExerciseForm({
  initialData,
  onSubmit,
}: CodingExerciseFormProps) {
  const [formData, setFormData] = useState({
    text: initialData?.text || '',
    codeTemplate: initialData?.codeTemplate || '',
    language: initialData?.language || 'javascript',
    testCases: initialData?.testCases || '',
    expectedOutput: initialData?.expectedOutput || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      type: 'CODING_EXERCISE',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="text" className="block text-sm font-medium mb-1">
          Question Text
        </label>
        <Textarea
          id="text"
          name="text"
          value={formData.text}
          onChange={handleChange}
          required
          placeholder="Write your coding exercise question here..."
          className="w-full"
          rows={3}
        />
      </div>

      <div>
        <label htmlFor="language" className="block text-sm font-medium mb-1">
          Programming Language
        </label>
        <Select
          id="language"
          name="language"
          value={formData.language}
          onChange={handleChange}
          required
          className="w-full"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
        </Select>
      </div>

      <div>
        <label htmlFor="codeTemplate" className="block text-sm font-medium mb-1">
          Code Template
        </label>
        <Textarea
          id="codeTemplate"
          name="codeTemplate"
          value={formData.codeTemplate}
          onChange={handleChange}
          required
          placeholder="Provide a code template for students to start with..."
          className="w-full font-mono text-sm"
          rows={6}
        />
        <p className="text-xs text-gray-500 mt-1">
          This is the starting code that will be provided to students.
        </p>
      </div>

      <div>
        <label htmlFor="testCases" className="block text-sm font-medium mb-1">
          Test Cases (JSON format)
        </label>
        <Textarea
          id="testCases"
          name="testCases"
          value={formData.testCases}
          onChange={handleChange}
          required
          placeholder='[{"input": "5", "expected": "25"}, {"input": "10", "expected": "100"}]'
          className="w-full font-mono text-sm"
          rows={4}
        />
        <p className="text-xs text-gray-500 mt-1">
          Enter test cases in JSON format. Each test case should have input and expected values.
        </p>
      </div>

      <div>
        <label htmlFor="expectedOutput" className="block text-sm font-medium mb-1">
          Expected Output (JSON format)
        </label>
        <Textarea
          id="expectedOutput"
          name="expectedOutput"
          value={formData.expectedOutput}
          onChange={handleChange}
          required
          placeholder='["25", "100"]'
          className="w-full font-mono text-sm"
          rows={4}
        />
        <p className="text-xs text-gray-500 mt-1">
          Enter expected outputs in JSON format. These will be used to validate student submissions.
        </p>
      </div>

      <Button type="submit" className="w-full">
        Save Coding Exercise
      </Button>
    </form>
  );
}