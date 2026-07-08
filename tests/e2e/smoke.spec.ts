import { expect, test } from "@playwright/test";

test("health endpoint is ok", async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/health`);
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.status).toBe("ok");
});

test("scheduler requires secret", async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/scheduler`);
  expect(response.status()).toBe(401);
});

test("queue requires secret", async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/queue`);
  expect(response.status()).toBe(401);
});

