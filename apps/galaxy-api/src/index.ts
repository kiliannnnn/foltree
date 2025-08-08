import Fastify, { FastifyRequest, FastifyReply } from 'fastify';

const fastify = Fastify({ logger: true });

fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
  return { hello: 'galaxy' };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('API running on http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
