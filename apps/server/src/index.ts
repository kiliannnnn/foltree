import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyRawBody from 'fastify-raw-body';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
import registerAuthRoutes from './routes/auth';
import registerUserRoutes from './routes/users';
import registerBillingRoutes from './routes/billing';
import { createBillingProvider } from './billing/provider';
import { BillingStore } from './billing/store';

function configuredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value || value === name || value.startsWith('YOUR_')) return undefined;
  return value;
}

export async function buildServer() {
  const fastify = Fastify({ logger: true });
  const port = Number(process.env.PORT) || 3000;
  const base = process.env.API_BASE || `http://localhost:${port}`;

  await fastify.register(fastifyCors, {
    origin: (origin, cb) => {
      const allowed = [
        'http://localhost:1420', // Tauri frontend default
        'http://localhost:4321', // Astro dev (light)
        'http://localhost:1421', // possible HMR host
        'tauri://localhost',
      ];
      allowed.push(
        ...(process.env.CORS_ALLOWED_ORIGINS ?? '')
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      );
      allowed.push(base);
      if (!origin) return cb(null, true);
      if (origin.startsWith('chrome-extension://') || origin.startsWith('moz-extension://')) {
        return cb(null, true);
      }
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
        title: 'Foltree API',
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

  await fastify.register(fastifyRawBody, {
    field: 'rawBody',
    global: false,
    encoding: 'utf8',
    runFirst: true,
  });

  const core = await import('core');
  const { supabase } = core as any;
  if (!supabase) {
    fastify.log.warn('Supabase client not initialized at startup — check SUPABASE_URL and SUPABASE_ANON_KEY');
  } else {
    fastify.log.info('Supabase client initialized');
  }

  // Register external route modules (keeps this file small)
  await registerAuthRoutes(fastify, { supabase });
  await registerUserRoutes(fastify, core as any);
  const serviceUrl = configuredEnv('SUPABASE_URL');
  const serviceKey = configuredEnv('SUPABASE_SECRET_KEY');
  const serviceClient = serviceUrl && serviceKey
    ? createClient(serviceUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;
  if (!serviceClient) {
    fastify.log.warn('Supabase admin billing client not initialized; billing persistence is disabled');
  }
  await registerBillingRoutes(fastify, {
    supabase,
    provider: createBillingProvider(),
    store: new BillingStore(serviceClient),
  });

  return fastify;
}

const main = async () => {
  const port = Number(process.env.PORT) || 3000;
  const base = process.env.API_BASE || `http://localhost:${port}`;
  const fastify = await buildServer();
  try {
    await fastify.ready();
    // Bind every interface, not Fastify's 127.0.0.1 default: inside a
    // container that default is unreachable from outside, and the symptom is a
    // healthy-looking process that never answers. HOST stays overridable for
    // anyone who wants loopback only.
    await fastify.listen({ port, host: process.env.HOST ?? '0.0.0.0' });
    console.log(`Foltree API listening on ${base}`);
    console.log(`Swagger UI available at ${base}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

if (require.main === module) void main();
