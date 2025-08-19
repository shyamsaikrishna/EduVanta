# Coding Exercises in EduVanta

This document provides an overview of the coding exercise feature in EduVanta, which allows instructors to create programming assignments and students to submit and execute code directly within the platform.

## Features

- Support for multiple programming languages: JavaScript, Python, Java, C, and C++
- Code execution in a secure environment
- Automated testing against instructor-defined test cases
- Integration with the existing quiz and gamification system
- XP awards for successful code submissions

## For Instructors

### Creating Coding Exercises

1. Navigate to the course management section in the admin dashboard
2. Create a new quiz or edit an existing one
3. Add a new question and select "Coding Exercise" as the question type
4. Fill in the following fields:
   - Question text: Instructions for the coding exercise
   - Programming language: Select the language for the exercise
   - Code template: Provide starter code for students
   - Test cases: Define input values for testing (in JSON format)
   - Expected output: Define expected outputs for each test case (in JSON format)
5. Save the question and publish the quiz

### Example Test Cases (JSON format)

```json
[
  {"input": "5", "expected": "25"},
  {"input": "10", "expected": "100"}
]
```

### Example Expected Output (JSON format)

```json
["25", "100"]
```

## For Students

### Completing Coding Exercises

1. Navigate to the course and select the quiz containing coding exercises
2. For coding exercise questions, you'll see a code editor with the provided template
3. Write your code to solve the problem
4. Click "Run Code" to execute your solution
5. The system will run your code against the test cases and provide feedback
6. If all tests pass, you'll receive XP and can proceed to the next question

## Technical Implementation

### Backend

The coding exercise feature is implemented using the following components:

- `CodeExecutionService`: Handles code execution in various languages
- `QuizzesService.executeCode`: Processes code submissions and awards XP
- `SubmitCodeDto`: Defines the structure for code submissions
- Database schema updates to support coding exercises

### Frontend

- `CodingExercise.tsx`: Component for rendering the code editor and execution results
- `QuestionTypes.tsx`: Component for rendering different question types including coding exercises
- `CodingExerciseForm.tsx`: Component for instructors to create and edit coding exercises

## Security Considerations

The code execution service implements several security measures:

1. Code execution in isolated temporary directories
2. Resource limits on execution time and memory usage
3. Cleanup of temporary files after execution
4. Input validation to prevent command injection

## Supported Languages

| Language   | Compilation                | Execution               |
|------------|----------------------------|------------------------|
| JavaScript | N/A (Interpreted)          | `node script.js`       |
| Python     | N/A (Interpreted)          | `python script.py`     |
| Java       | `javac Main.java`          | `java Main`            |
| C          | `gcc -o program program.c` | `./program`            |
| C++        | `g++ -o program program.cpp` | `./program`          |