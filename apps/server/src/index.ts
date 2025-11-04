import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { loadUsers, saveUsers, User } from 'core';

import dotenv from 'dotenv';
dotenv.config();

const fastify = Fastify({ logger: true });

function serializeUser(user: any) {
  return {
    id: user._id,
    name: user._name,
    email: user._email,
  };
}

const main = async () => {
  const port = Number(process.env.PORT) || 3000;
  const base = process.env.API_BASE || `http://localhost:${port}`;

  await fastify.register(fastifyCors, {
    origin: (origin, cb) => {
      const allowed = [
        'http://localhost:1420', // Tauri frontend default
        'http://localhost:4321', // Astro dev (light)
        'http://localhost:1421', // possible HMR host
      ];
      allowed.push(base);
      if (!origin) return cb(null, true);
      if (allowed.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Galaxy API',
        description: 'API for managing users',
        version: '0.1.0',
      },
      servers: [{ url: base }],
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
  fastify.get('/users', async (request, reply) => {
    const users = loadUsers();
    return users.map(serializeUser);
  });

  // Get user by ID
  fastify.get<{ Params: { id: string } }>('/users/:id', async (request, reply) => {
    const users = loadUsers();
    const user = users.find(u => u.id === request.params.id);
    if (!user) return reply.code(404).send({ error: 'User not found' });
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
    if (!user) return reply.code(404).send({ error: 'User not found' });
    if (name) user.name = name;
    if (email) user.email = email;
    saveUsers(users);
    return serializeUser(user);
  });

  // Delete user (hard delete)
  fastify.delete<{ Params: { id: string } }>('/users/:id', async (request, reply) => {
    let users = loadUsers();
    const initialLen = users.length;
    users = users.filter(u => u.id !== request.params.id);
    if (users.length === initialLen) return reply.code(404).send({ error: 'User not found' });
    saveUsers(users);
    return { success: true };
  });

    try {
    await fastify.ready();
    await fastify.listen({ port });
    console.log(`Galaxy API listening on ${base}`);
    console.log(`Swagger UI available at ${base}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

main();