import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { loadUsers, saveUsers } from 'galaxy-core/src/stores/userStore';
import { User } from 'galaxy-core/src/classes/User';

const fastify = Fastify({ logger: true });

function serializeUser(user: any) {
  return {
    id: user._id,
    name: user._name,
    email: user._email,
    deleted: typeof user.isDeleted === 'function' ? user.isDeleted() : user._deleted,
  };
}

const main = async () => {
  await fastify.register(fastifyCors, {
    origin: 'http://localhost:1420',
    credentials: true,
  });
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Galaxy API',
        description: 'API for managing users',
        version: '0.1.0',
      },
      servers: [{ url: 'http://localhost:3000' }],
    },
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
    staticCSP: true,
  });

  // Get all users
  fastify.get<{ Querystring: { includeDeleted?: string } }>('/users', async (request, reply) => {
    const includeDeleted = request.query.includeDeleted === 'true';
    const users = loadUsers().filter(u => includeDeleted || !u.isDeleted());
    return users.map(serializeUser);
  });

  // Get user by ID
  fastify.get<{ Params: { id: string } }>('/users/:id', async (request, reply) => {
    const users = loadUsers();
    const user = users.find(u => u.id === request.params.id);
    if (!user || user.isDeleted()) return reply.code(404).send({ error: 'User not found' });
    return serializeUser(user);
  });

  // Create user
  fastify.post('/users', async (request, reply) => {
    const { name, email } = request.body as { name: string; email: string };
    if (!name || !email) return reply.code(400).send({ error: 'Missing name or email' });
    const users = loadUsers();
    const user = new User(name, email);
    users.push(user);
    saveUsers(users);
    return reply.code(201).send(serializeUser(user));
  });

  // Update user
  fastify.put<{ Params: { id: string } }>('/users/:id', async (request, reply) => {
    const { name, email } = request.body as { name?: string; email?: string };
    const users = loadUsers();
    const user = users.find(u => u.id === request.params.id);
    if (!user || user.isDeleted()) return reply.code(404).send({ error: 'User not found' });
    if (name) user.name = name;
    if (email) user.email = email;
    saveUsers(users);
    return serializeUser(user);
  });

  // Delete user (soft delete)
  fastify.delete<{ Params: { id: string } }>('/users/:id', async (request, reply) => {
    const users = loadUsers();
    const user = users.find(u => u.id === request.params.id);
    if (!user || user.isDeleted()) return reply.code(404).send({ error: 'User not found' });
    user.delete();
    saveUsers(users);
    return { success: true };
  });

  // Restore user (undelete)
  fastify.post<{ Params: { id: string } }>('/users/:id/restore', async (request, reply) => {
    const users = loadUsers();
    const user = users.find(u => u.id === request.params.id);
    if (!user || !user.isDeleted()) return reply.code(404).send({ error: 'User not found or not deleted' });
    (user as any)._deleted = false;
    saveUsers(users);
    return { success: true };
  });

  try {
    await fastify.ready();
    await fastify.listen({ port: 3000 });
    console.log('Galaxy API listening on http://localhost:3000');
    console.log('Swagger UI available at http://localhost:3000/docs');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

main();