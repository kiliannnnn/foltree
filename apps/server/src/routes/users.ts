import type { FastifyInstance } from 'fastify';
import type { User } from "types";

function serializeUser(user: User) {
  return {
    id: user.id ?? user.id,
    name: user.name ?? user.name,
    email: user.email ?? user.email,
  };
}

export async function registerUserRoutes(fastify: FastifyInstance, core: any) {
  const { loadUsers, saveUsers, User } = core as any;

  // List users (uses the core in-memory / file-backed store)
  fastify.get<{ Reply: any }>('/users', {
    schema: {
      summary: '',
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
            },
            additionalProperties: false,
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const users = loadUsers() as any[];
      return users.map(serializeUser);
    } catch (err: any) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to load users' });
    }
  });

  // Get user by ID
  fastify.get<{ Params: { id: string }; Reply: any }>('/users/:id', async (request, reply) => {
    try {
      const users = loadUsers() as any[];
      const user = users.find((u: any) => (u.id ?? u.id) === request.params.id);
      if (!user) return reply.code(404).send({ error: 'User not found' });
      return serializeUser(user);
    } catch (err: any) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to load user' });
    }
  });

  // Create user
  fastify.post<{ Reply: any }>('/users', async (request, reply) => {
    const { name, email } = request.body as { name: string; email: string };
    if (!name || !email) return reply.code(400).send({ error: 'Missing name or email' });
    try {
      const users = loadUsers() as any[];
      const user = new User(name, email);
      users.push(user);
      saveUsers(users);
      return reply.code(201).send(serializeUser(user));
    } catch (err: any) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to create user' });
    }
  });

  // Update user
  fastify.put<{ Params: { id: string }; Reply: any }>('/users/:id', async (request, reply) => {
    const { name, email } = request.body as { name?: string; email?: string };
    try {
      const users = loadUsers() as any[];
      const user = users.find((u: any) => (u.id ?? u.id) === request.params.id);
      if (!user) return reply.code(404).send({ error: 'User not found' });
      if (name) user.name = name;
      if (email) user.email = email;
      saveUsers(users);
      return serializeUser(user);
    } catch (err: any) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to update user' });
    }
  });

  // Delete user (hard delete)
  fastify.delete<{ Params: { id: string }; Reply: any }>('/users/:id', async (request, reply) => {
    try {
      let users = loadUsers() as any[];
      const initialLen = users.length;
      users = users.filter((u: any) => (u.id ?? u.id) !== request.params.id);
      if (users.length === initialLen) return reply.code(404).send({ error: 'User not found' });
      saveUsers(users);
      return { success: true };
    } catch (err: any) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to delete user' });
    }
  });
}

export default registerUserRoutes;
