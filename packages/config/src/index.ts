import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables based on the app
export const loadEnv = (appName: 'backend' | 'web' | 'mobile') => {
  const envPath = path.resolve(process.cwd(), `.env${appName === 'web' ? '.local' : ''}`);
  dotenv.config({ path: envPath });
};

// Backend environment schema
export const backendEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  
  // Auth
  JWT_SECRET: z.string(),
  REFRESH_SECRET: z.string(),
  
  // Database & Cache
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  
  // Storage
  SUPABASE_URL: z.string(),
  SUPABASE_SERVICE_ROLE: z.string(),
  SUPABASE_BUCKET: z.string().default('eduvanta'),
  
  // Email
  SENDGRID_API_KEY: z.string(),
  EMAIL_FROM: z.string(),
  
  // Push
  FCM_PROJECT_ID: z.string(),
  FCM_SERVER_KEY: z.string(),
  
  // Monitoring
  SENTRY_DSN: z.string().optional(),
});

// Web environment schema
export const webEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string(),
  NEXT_PUBLIC_APP_NAME: z.string().default('EduVanta'),
  NEXT_PUBLIC_SUPABASE_URL: z.string(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string(),
  NEXT_PUBLIC_FCM_PROJECT_ID: z.string(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

// Mobile environment schema
export const mobileEnvSchema = z.object({
  API_BASE_URL: z.string(),
  EXPO_PUBLIC_SUPABASE_URL: z.string(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string(),
  FCM_PROJECT_ID: z.string(),
});

// Helper to validate and get environment variables
export const getBackendEnv = () => {
  loadEnv('backend');
  return backendEnvSchema.parse(process.env);
};

export const getWebEnv = () => {
  loadEnv('web');
  return webEnvSchema.parse(process.env);
};

export const getMobileEnv = () => {
  loadEnv('mobile');
  return mobileEnvSchema.parse(process.env);
};