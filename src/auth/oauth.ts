import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';

const envSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REDIRECT_URI: z.string().min(1).default('http://localhost:3000/oauth2callback'),
  GOOGLE_REFRESH_TOKEN: z.string().optional(),
});

export async function getWorkspaceToken(): Promise<string> {
  const env = envSchema.parse(process.env);

  const client = new OAuth2Client(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_REDIRECT_URI
  );

  if (env.GOOGLE_REFRESH_TOKEN) {
    client.setCredentials({
      refresh_token: env.GOOGLE_REFRESH_TOKEN,
    });
    
    const { token } = await client.getAccessToken();
    if (!token) {
      throw new Error('Failed to get access token');
    }
    return token;
  }

  throw new Error('GOOGLE_REFRESH_TOKEN is missing. Implement initial auth flow to get it.');
}