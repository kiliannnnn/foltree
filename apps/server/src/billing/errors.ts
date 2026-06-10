import type { FastifyReply, FastifyRequest } from 'fastify';
import type { BillingApiError } from 'types';

export class BillingError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly retryable = false,
  ) {
    super(message);
  }
}

export function sendBillingError(
  request: FastifyRequest,
  reply: FastifyReply,
  error: unknown,
) {
  const billingError = error instanceof BillingError
    ? error
    : new BillingError(502, 'provider_error', 'The billing provider could not complete the request.', true);
  if (!(error instanceof BillingError)) {
    request.log.error({ error }, 'Billing provider request failed');
  }
  const payload: BillingApiError = {
    code: billingError.code,
    message: billingError.message,
    retryable: billingError.retryable,
    requestId: request.id,
  };
  return reply.code(billingError.statusCode).send(payload);
}
