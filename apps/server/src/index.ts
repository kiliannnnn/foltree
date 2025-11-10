import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import dotenv from 'dotenv';
dotenv.config();
import registerAuthRoutes from './routes/auth';
import registerUserRoutes from './routes/users';

const fastify = Fastify({ logger: true });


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
        description: '',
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

  const core = await import('core');
  const { loadUsers, saveUsers, User, supabase } = core as any;
  if (!supabase) {
    fastify.log.warn('Supabase client not initialized at startup — check SUPABASE_URL and SUPABASE_ANON_KEY');
  } else {
    fastify.log.info('Supabase client initialized');
  }

  // Register external route modules (keeps this file small)
  await registerAuthRoutes(fastify, { supabase });
  await registerUserRoutes(fastify, core as any);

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