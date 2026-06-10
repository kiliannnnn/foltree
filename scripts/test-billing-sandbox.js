#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

function loadRootEnv() {
  const file = path.resolve(".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    if (process.env[key] === undefined) process.env[key] = trimmed.slice(separator + 1);
  }
}

loadRootEnv();

const mutate = process.argv.includes("--mutate");
const apiBase = (process.env.BILLING_TEST_API_BASE ?? "http://localhost:3000").replace(/\/$/, "");
const email = process.env.BILLING_TEST_EMAIL;
const password = process.env.BILLING_TEST_PASSWORD;

if (mutate && process.env.POLAR_SERVER !== "sandbox") {
  throw new Error("Mutation checks are allowed only when POLAR_SERVER=sandbox.");
}

async function request(pathname, init = {}, token) {
  const response = await fetch(`${apiBase}${pathname}`, {
    ...init,
    headers: {
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const payload = await response.json().catch(() => null);
  return { response, payload };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function report(label, detail = "ok") {
  console.log(`[billing] ${label}: ${detail}`);
}

async function products(placement) {
  const { response, payload } = await request(`/billing/products?placement=${placement}`);
  assert(response.ok, `${placement} products failed (${response.status}).`);
  assert(Array.isArray(payload?.products), `${placement} products returned an invalid response.`);
  report(`${placement} products`, `${payload.products.length} available`);
  return payload.products;
}

async function main() {
  const statusResult = await request("/billing/status");
  assert(statusResult.response.ok, `Billing status failed (${statusResult.response.status}).`);
  assert(statusResult.payload?.enabled, "Billing provider is not enabled.");
  assert(statusResult.payload?.persistenceReady, "Billing persistence is not ready.");
  report("status", `${statusResult.payload.provider}, persistence ready`);

  const [plans, catalog, tips] = await Promise.all([
    products("pricing"),
    products("catalog"),
    products("tip"),
  ]);

  const tip = tips.find((item) => item.customPrice);
  if (tip) {
    const amount = tip.customPrice.presetAmount ?? tip.customPrice.minimumAmount;
    const result = await request("/billing/tips/checkout", {
      method: "POST",
      body: JSON.stringify({ productId: tip.id, amount }),
    });
    assert(result.response.ok && result.payload?.url, `Tip checkout failed (${result.response.status}).`);
    report("tip checkout", "session created");
  } else {
    report("tip checkout", "skipped, no custom-price tip product");
  }

  const product = catalog.find((item) => !item.recurring);
  if (product) {
    const result = await request("/billing/products/checkout", {
      method: "POST",
      body: JSON.stringify({ productIds: [product.id] }),
    });
    assert(result.response.ok && result.payload?.url, `Product checkout failed (${result.response.status}).`);
    report("product checkout", "session created");
  } else {
    report("product checkout", "skipped, no catalog product");
  }

  const unauthenticated = await request("/billing/subscription");
  assert(unauthenticated.response.status === 401, "Subscription endpoint did not require authentication.");
  report("authentication guard");

  if (!email || !password) {
    assert(!mutate, "BILLING_TEST_EMAIL and BILLING_TEST_PASSWORD are required with --mutate.");
    report("authenticated checks", "skipped, test credentials are unset");
    return;
  }

  const signIn = await request("/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  assert(signIn.response.ok && signIn.payload?.session?.access_token, "Sandbox sign-in failed.");
  const token = signIn.payload.session.access_token;
  report("sandbox sign-in");

  let subscriptionResult = await request("/billing/subscription", {}, token);
  assert(subscriptionResult.response.ok, `Subscription reconciliation failed (${subscriptionResult.response.status}).`);
  let subscription = subscriptionResult.payload?.subscription ?? null;
  report("subscription reconciliation", subscription ? `${subscription.productName}: ${subscription.status}` : "no subscription");

  if (subscription) {
    const duplicate = await request("/billing/subscription/subscribe", {
      method: "POST",
      body: JSON.stringify({ planId: subscription.productId }),
    }, token);
    assert(
      duplicate.response.status === 409 && duplicate.payload?.code === "subscription_exists",
      "Duplicate subscription protection failed.",
    );
    report("duplicate subscription guard");

    const portal = await request("/billing/subscription/portal", {
      method: "POST",
      body: JSON.stringify({}),
    }, token);
    assert(portal.response.ok && portal.payload?.url, `Portal creation failed (${portal.response.status}).`);
    report("portal", "session created");
  } else if (plans[0]) {
    const checkout = await request("/billing/subscription/subscribe", {
      method: "POST",
      body: JSON.stringify({ planId: plans[0].id }),
    }, token);
    assert(checkout.response.ok && checkout.payload?.url, `Subscription checkout failed (${checkout.response.status}).`);
    report("subscription checkout", "session created");
  }

  if (!mutate) return;
  assert(subscription, "Mutation checks require an existing subscription.");
  const alternate = plans.find((plan) => plan.id !== subscription.productId);
  assert(alternate, "Mutation checks require at least two subscription plans.");
  const originalPlanId = subscription.productId;

  try {
    const changed = await request("/billing/subscription/change", {
      method: "POST",
      body: JSON.stringify({ planId: alternate.id }),
    }, token);
    assert(changed.response.ok, `Plan change failed (${changed.response.status}).`);
    report("plan change");

    const canceled = await request("/billing/subscription/cancel", {
      method: "POST",
      body: JSON.stringify({ reason: "other", comment: "Galaxy sandbox reliability test" }),
    }, token);
    assert(canceled.response.ok && canceled.payload?.subscription?.cancelAtPeriodEnd, `Cancellation failed (${canceled.response.status}).`);
    report("cancellation");

    const resumed = await request("/billing/subscription/resume", {
      method: "POST",
      body: JSON.stringify({}),
    }, token);
    assert(resumed.response.ok && !resumed.payload?.subscription?.cancelAtPeriodEnd, `Resume failed (${resumed.response.status}).`);
    report("resume");
  } finally {
    subscriptionResult = await request("/billing/subscription", {}, token);
    subscription = subscriptionResult.payload?.subscription;
    if (subscription?.cancelAtPeriodEnd) {
      await request("/billing/subscription/resume", { method: "POST", body: JSON.stringify({}) }, token);
    }
    if (subscription?.productId && subscription.productId !== originalPlanId) {
      await request("/billing/subscription/change", {
        method: "POST",
        body: JSON.stringify({ planId: originalPlanId }),
      }, token);
    }
  }
  report("mutation cleanup", "original plan restored");
}

main().catch((error) => {
  console.error(`[billing] failed: ${error.message}`);
  process.exitCode = 1;
});
