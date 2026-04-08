import { z } from 'zod';

/**
 * Environment variable schema with validation
 * Validates required configuration for the MeetingMind application
 */
const envSchema = z.object({
  PORT: z.string().default('8080').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

/**
 * Parse and validate environment variables
 * Throws an error if validation fails
 */
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('❌ Environment validation failed:', error);
    throw new Error('Invalid environment configuration');
  }
}

/**
 * Validated and typed environment configuration
 */
export const env = validateEnv();

/**
 * Environment schema type
 */
export type Env = z.infer<typeof envSchema>;
