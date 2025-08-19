'use client';

import { useState } from 'react';
import CodingExercise from './CodingExercise';

interface Option {
  id: string;
  text: string;
}

interface QuestionProps {
  id: string;
  text: string;
  type: string;
  options?: Option[];
  codeTemplate?: string;
  language?: string;
  selectedOption?: string;
  onOptionSelect?: (questionId: string, optionId: string) => void;
}

export function MultipleChoiceQuestion({
  id,
  text,
  options = [],
  selectedOption,
  onOptionSelect,
}: QuestionProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{text}</h3>
      <div className="space-y-2">
        {options.map((option) => (
          <div
            key={option.id}
            className={`p-3 border rounded-lg cursor-pointer transition-colors ${selectedOption === option.id ? 'bg-blue-100 border-blue-500 dark:bg-blue-900/30 dark:border-blue-400' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            onClick={() => onOptionSelect?.(id, option.id)}
          >
            {option.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrueFalseQuestion({
  id,
  text,
  selectedOption,
  onOptionSelect,
}: QuestionProps) {
  const options = [
    { id: 'true', text: 'True' },
    { id: 'false', text: 'False' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{text}</h3>
      <div className="space-y-2">
        {options.map((option) => (
          <div
            key={option.id}
            className={`p-3 border rounded-lg cursor-pointer transition-colors ${selectedOption === option.id ? 'bg-blue-100 border-blue-500 dark:bg-blue-900/30 dark:border-blue-400' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            onClick={() => onOptionSelect?.(id, option.id)}
          >
            {option.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShortAnswerQuestion({
  id,
  text,
  onOptionSelect,
}: QuestionProps) {
  const [answer, setAnswer] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setAnswer(value);
    onOptionSelect?.(id, value);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{text}</h3>
      <textarea
        className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        rows={4}
        value={answer}
        onChange={handleChange}
        placeholder="Type your answer here..."
      />
    </div>
  );
}

export function CodingQuestion({
  id,
  text,
  codeTemplate = '',
  language = 'javascript',
}: QuestionProps) {
  return (
    <CodingExercise
      questionId={id}
      text={text}
      codeTemplate={codeTemplate}
      language={language}
    />
  );
}

export default function QuestionComponent(props: QuestionProps) {
  switch (props.type) {
    case 'MULTIPLE_CHOICE':
      return <MultipleChoiceQuestion {...props} />;
    case 'TRUE_FALSE':
      return <TrueFalseQuestion {...props} />;
    case 'SHORT_ANSWER':
      return <ShortAnswerQuestion {...props} />;
    case 'CODING_EXERCISE':
      return <CodingQuestion {...props} />;
    default:
      return <div>Unsupported question type: {props.type}</div>;
  }
}