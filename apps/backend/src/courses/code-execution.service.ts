import { Injectable, BadRequestException } from '@nestjs/common';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as util from 'util';

const execPromise = util.promisify(exec);

interface CodeExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  testResults?: {
    passed: boolean;
    input: string;
    expected: string;
    actual: string;
    description?: string;
  }[];
  passedCount?: number;
  totalTests?: number;
}

@Injectable()
export class CodeExecutionService {
  private readonly tempDir: string;

  constructor() {
    // Create a temporary directory for code execution
    this.tempDir = path.join(os.tmpdir(), 'eduvanta-code-execution');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  async executeCode(
    code: string,
    language: string,
    testCases: any[] = [],
    expectedOutputs: string[] = [],
  ): Promise<CodeExecutionResult> {
    // Generate a unique ID for this execution
    const executionId = Date.now().toString();
    const workDir = path.join(this.tempDir, executionId);
    
    // Create a directory for this execution
    fs.mkdirSync(workDir, { recursive: true });
    
    try {
      switch (language.toLowerCase()) {
        case 'java':
          return await this.executeJava(code, workDir, testCases, expectedOutputs);
        case 'python':
          return await this.executePython(code, workDir, testCases, expectedOutputs);
        case 'javascript':
        case 'js':
          return await this.executeJavaScript(code, workDir, testCases, expectedOutputs);
        case 'c':
          return await this.executeC(code, workDir, testCases, expectedOutputs);
        case 'cpp':
        case 'c++':
          return await this.executeCpp(code, workDir, testCases, expectedOutputs);
        default:
          throw new BadRequestException(`Unsupported language: ${language}`);
      }
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.message || 'Unknown error occurred during code execution',
      };
    } finally {
      // Clean up the directory
      this.cleanupDirectory(workDir);
    }
  }

  private async executeJava(code: string, workDir: string, testCases: any[], expectedOutputs: string[]): Promise<CodeExecutionResult> {
    // Extract the class name from the code
    const classNameMatch = code.match(/public\s+class\s+(\w+)/);
    if (!classNameMatch) {
      throw new BadRequestException('Could not find a public class in the Java code');
    }
    
    const className = classNameMatch[1];
    const filePath = path.join(workDir, `${className}.java`);
    
    // Write the code to a file
    fs.writeFileSync(filePath, code);
    
    try {
      // Compile the Java code
      await execPromise(`javac ${filePath}`);
      
      // Run tests
      const testResults = [];
      let passedCount = 0;
      
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        const expectedOutput = expectedOutputs[i] || '';
        
        // Run the Java program with the test input
        const { stdout, stderr } = await execPromise(
          `cd ${workDir} && java ${className}`,
          { input: testCase.input }
        );
        
        const actualOutput = stdout.trim();
        const passed = actualOutput === expectedOutput.trim();
        
        if (passed) passedCount++;
        
        testResults.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          description: testCase.description,
        });
      }
      
      return {
        success: true,
        output: 'Code executed successfully',
        testResults,
        passedCount,
        totalTests: testCases.length,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.stderr || error.message,
      };
    }
  }

  private async executePython(code: string, workDir: string, testCases: any[], expectedOutputs: string[]): Promise<CodeExecutionResult> {
    const filePath = path.join(workDir, 'solution.py');
    
    // Write the code to a file
    fs.writeFileSync(filePath, code);
    
    try {
      // Run tests
      const testResults = [];
      let passedCount = 0;
      
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        const expectedOutput = expectedOutputs[i] || '';
        
        // Run the Python program with the test input
        const { stdout, stderr } = await execPromise(
          `python ${filePath}`,
          { input: testCase.input }
        );
        
        const actualOutput = stdout.trim();
        const passed = actualOutput === expectedOutput.trim();
        
        if (passed) passedCount++;
        
        testResults.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          description: testCase.description,
        });
      }
      
      return {
        success: true,
        output: 'Code executed successfully',
        testResults,
        passedCount,
        totalTests: testCases.length,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.stderr || error.message,
      };
    }
  }

  private async executeJavaScript(code: string, workDir: string, testCases: any[], expectedOutputs: string[]): Promise<CodeExecutionResult> {
    const filePath = path.join(workDir, 'solution.js');
    
    // Write the code to a file
    fs.writeFileSync(filePath, code);
    
    try {
      // Run tests
      const testResults = [];
      let passedCount = 0;
      
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        const expectedOutput = expectedOutputs[i] || '';
        
        // Run the JavaScript program with the test input
        const { stdout, stderr } = await execPromise(
          `node ${filePath}`,
          { input: testCase.input }
        );
        
        const actualOutput = stdout.trim();
        const passed = actualOutput === expectedOutput.trim();
        
        if (passed) passedCount++;
        
        testResults.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          description: testCase.description,
        });
      }
      
      return {
        success: true,
        output: 'Code executed successfully',
        testResults,
        passedCount,
        totalTests: testCases.length,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.stderr || error.message,
      };
    }
  }

  private async executeC(code: string, workDir: string, testCases: any[], expectedOutputs: string[]): Promise<CodeExecutionResult> {
    const filePath = path.join(workDir, 'solution.c');
    const executablePath = path.join(workDir, 'solution');
    
    // Write the code to a file
    fs.writeFileSync(filePath, code);
    
    try {
      // Compile the C code
      await execPromise(`gcc ${filePath} -o ${executablePath}`);
      
      // Run tests
      const testResults = [];
      let passedCount = 0;
      
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        const expectedOutput = expectedOutputs[i] || '';
        
        // Run the compiled program with the test input
        const { stdout, stderr } = await execPromise(
          executablePath,
          { input: testCase.input }
        );
        
        const actualOutput = stdout.trim();
        const passed = actualOutput === expectedOutput.trim();
        
        if (passed) passedCount++;
        
        testResults.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          description: testCase.description,
        });
      }
      
      return {
        success: true,
        output: 'Code executed successfully',
        testResults,
        passedCount,
        totalTests: testCases.length,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.stderr || error.message,
      };
    }
  }

  private async executeCpp(code: string, workDir: string, testCases: any[], expectedOutputs: string[]): Promise<CodeExecutionResult> {
    const filePath = path.join(workDir, 'solution.cpp');
    const executablePath = path.join(workDir, 'solution');
    
    // Write the code to a file
    fs.writeFileSync(filePath, code);
    
    try {
      // Compile the C++ code
      await execPromise(`g++ ${filePath} -o ${executablePath}`);
      
      // Run tests
      const testResults = [];
      let passedCount = 0;
      
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        const expectedOutput = expectedOutputs[i] || '';
        
        // Run the compiled program with the test input
        const { stdout, stderr } = await execPromise(
          executablePath,
          { input: testCase.input }
        );
        
        const actualOutput = stdout.trim();
        const passed = actualOutput === expectedOutput.trim();
        
        if (passed) passedCount++;
        
        testResults.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          description: testCase.description,
        });
      }
      
      return {
        success: true,
        output: 'Code executed successfully',
        testResults,
        passedCount,
        totalTests: testCases.length,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: error.stderr || error.message,
      };
    }
  }

  private cleanupDirectory(directory: string): void {
    try {
      if (fs.existsSync(directory)) {
        const files = fs.readdirSync(directory);
        for (const file of files) {
          const filePath = path.join(directory, file);
          fs.unlinkSync(filePath);
        }
        fs.rmdirSync(directory);
      }
    } catch (error) {
      console.error(`Error cleaning up directory ${directory}:`, error);
    }
  }
}