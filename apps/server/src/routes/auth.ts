import type { FastifyInstance } from 'fastify';

export async function registerAuthRoutes(fastify: FastifyInstance, core: any) {
  const { supabase } = core;

  // Auth: Sign up (create user via Supabase)
  fastify.post(
    '/auth/signup',
    {
      schema: {
        summary: 'Sign up a new user',
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
            confirmPassword: { type: 'string' },
            username: { type: 'string' },
          },
        },
        response: {
          201: { type: 'object', properties: { data: { type: 'object', additionalProperties: true } } },
          400: { type: 'object', properties: { error: { type: 'string' } } },
          500: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      const body = request.body as any || {};
      const email = body.email;
      const password = body.password;
      const confirmPassword = body.confirmPassword;

      if (!email || !password) return reply.code(400).send({ error: 'Missing email or password' });
      
      // Check password confirmation if provided
      if (confirmPassword && password !== confirmPassword) {
        return reply.code(400).send({ error: 'Passwords do not match' });
      }
      
      if (!supabase) return reply.code(500).send({ error: 'Supabase client not initialized' });

      try {
        const { error, data } = await supabase.auth.signUp({ email, password });
        if (error) return reply.code(400).send({ error: error.message });
        return reply.code(201).send({ data });
      } catch (err: any) {
        request.log.error(err);
        return reply.code(500).send({ error: 'Sign up failed' });
      }
    }
  );

  // Auth: Sign in (returns session and user)
  fastify.post(
    '/auth/signin',
    {
      schema: {
        summary: 'Sign in an existing user',
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        response: {
          200: { type: 'object', properties: { session: { type: 'object', additionalProperties: true }, user: { type: 'object', additionalProperties: true } } },
          400: { type: 'object', properties: { error: { type: 'string' } } },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          500: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      const body = request.body as any || {};
      const email = body.email;
      const password = body.password;

      if (!email || !password) return reply.code(400).send({ error: 'Missing email or password' });
      if (!supabase) return reply.code(500).send({ error: 'Supabase client not initialized' });

      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return reply.code(401).send({ error: error.message });
        return reply.send({ session: data.session, user: data.user });
      } catch (err: any) {
        request.log.error(err);
        return reply.code(500).send({ error: 'Sign in failed' });
      }
    }
  );

  // Auth: Refresh an expired access token using the stored refresh token.
  // Lets non-browser clients (CLI, scripts) keep a session alive without
  // talking to the auth provider directly.
  fastify.post(
    '/auth/refresh',
    {
      schema: {
        summary: 'Refresh a session from a refresh token',
        body: {
          type: 'object',
          required: ['refresh_token'],
          properties: {
            refresh_token: { type: 'string' },
          },
        },
        response: {
          200: { type: 'object', properties: { session: { type: 'object', additionalProperties: true }, user: { type: 'object', additionalProperties: true } } },
          400: { type: 'object', properties: { error: { type: 'string' } } },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          500: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      const body = (request.body as any) || {};
      const refresh_token = body.refresh_token;

      if (!refresh_token) return reply.code(400).send({ error: 'Missing refresh_token' });
      if (!supabase) return reply.code(500).send({ error: 'Supabase client not initialized' });

      try {
        const { data, error } = await supabase.auth.refreshSession({ refresh_token });
        if (error || !data?.session) {
          return reply.code(401).send({ error: error?.message || 'Could not refresh session' });
        }
        return reply.send({ session: data.session, user: data.user });
      } catch (err: any) {
        request.log.error(err);
        return reply.code(500).send({ error: 'Refresh failed' });
      }
    }
  );

  // Auth: Sign out
  fastify.post(
    '/auth/signout',
    {
      schema: {
        summary: 'Sign out a user (client should also clear stored tokens)',
        body: {
          type: 'object',
          properties: {
            refresh_token: { type: 'string' },
          },
        },
        response: {
          200: { type: 'object', properties: { success: { type: 'boolean' }, note: { type: 'string' } } },
          500: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      const body = request.body as any || {};
      const refresh_token = body.refresh_token;

      if (!supabase) return reply.code(500).send({ error: 'Supabase client not initialized' });
      try {
        await supabase.auth.signOut();
      } catch (err: any) {
        request.log.warn('supabase.signOut failed', err?.message || err);
      }

      return reply.send({ success: true, note: 'Client should clear stored tokens (access/refresh).' });
    }
  );
}

export default registerAuthRoutes;
