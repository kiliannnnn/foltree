import type { SupabaseClient } from '@supabase/supabase-js';
import type { BillingSubscription } from 'types';
import type { BillingWebhookEvent } from './types';

type SubscriptionRecord = BillingSubscription & { customerId: string };

function fromRow(row: any): SubscriptionRecord {
  return {
    id: row.provider_subscription_id,
    provider: row.provider,
    customerId: row.provider_customer_id,
    productId: row.provider_product_id,
    productName: row.product_name,
    status: row.status,
    amount: row.amount,
    currency: row.currency,
    recurringInterval: row.recurring_interval,
    recurringIntervalCount: row.recurring_interval_count,
    currentPeriodStart: row.current_period_start,
    currentPeriodEnd: row.current_period_end,
    trialStart: row.trial_start,
    trialEnd: row.trial_end,
    cancelAtPeriodEnd: row.cancel_at_period_end,
    canceledAt: row.canceled_at,
    startedAt: row.started_at,
    endsAt: row.ends_at,
    endedAt: row.ended_at,
    seats: row.seats,
    pendingChange: row.pending_product_id && row.pending_applies_at
      ? { productId: row.pending_product_id, appliesAt: row.pending_applies_at }
      : null,
    updatedAt: row.provider_updated_at,
  };
}

function providerPayload(subscription: SubscriptionRecord) {
  return {
    id: subscription.id,
    customerId: subscription.customerId,
    productId: subscription.productId,
    productName: subscription.productName,
    status: subscription.status,
    amount: subscription.amount,
    currency: subscription.currency,
    recurringInterval: subscription.recurringInterval,
    recurringIntervalCount: subscription.recurringIntervalCount,
    currentPeriodStart: subscription.currentPeriodStart,
    currentPeriodEnd: subscription.currentPeriodEnd,
    trialStart: subscription.trialStart ?? '',
    trialEnd: subscription.trialEnd ?? '',
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    canceledAt: subscription.canceledAt ?? '',
    startedAt: subscription.startedAt ?? '',
    endsAt: subscription.endsAt ?? '',
    endedAt: subscription.endedAt ?? '',
    seats: subscription.seats ?? '',
    pendingProductId: subscription.pendingChange?.productId ?? '',
    pendingAppliesAt: subscription.pendingChange?.appliesAt ?? '',
    providerUpdatedAt: subscription.updatedAt,
    metadata: {},
  };
}

export class BillingStore {
  constructor(private readonly client: SupabaseClient | null) {}

  get enabled() {
    return Boolean(this.client);
  }

  async getSubscription(userId: string): Promise<SubscriptionRecord | null> {
    if (!this.client) return null;
    const { data, error } = await this.client
      .from('billing_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data) : null;
  }

  async persistReconciliation(
    userId: string,
    email: string | undefined,
    subscription: SubscriptionRecord,
  ) {
    if (!this.client) return;
    const timestamp = subscription.updatedAt;
    const eventId = `reconcile:${subscription.id}:${timestamp}`;
    const { error } = await this.client.rpc('process_billing_subscription_event', {
      p_provider: 'polar',
      p_event_id: eventId,
      p_event_type: 'subscription.reconciled',
      p_event_created_at: timestamp,
      p_payload: providerPayload(subscription),
      p_user_id: userId,
      p_customer: { id: subscription.customerId, email },
      p_subscription: providerPayload(subscription),
    });
    if (error) throw error;
  }

  async processWebhook(event: BillingWebhookEvent) {
    if (!this.client) throw new Error('Supabase admin billing persistence is not configured.');
    const { error } = await this.client.rpc('process_billing_subscription_event', {
      p_provider: 'polar',
      p_event_id: event.id,
      p_event_type: event.type,
      p_event_created_at: event.createdAt,
      p_payload: event.payload,
      p_user_id: event.userId,
      p_customer: event.customer,
      p_subscription: providerPayload(event.subscription),
    });
    if (error) throw error;
  }
}
