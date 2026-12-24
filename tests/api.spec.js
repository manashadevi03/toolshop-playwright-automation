import { test, expect } from '@playwright/test';

test('product list has 9 products with the main fields', async ({ request }) => {
  const response = await request.get('/products?page=1');
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.data).toHaveLength(9);
  for (const product of body.data) {
    expect(product).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      price: expect.any(Number),
      in_stock: expect.any(Boolean),
    });
    expect(product.price).toBeGreaterThan(0);
  }
});

test('pages do not repeat products', async ({ request }) => {
  const ids = async (page) => {
    const body = await (await request.get('/products', { params: { page } })).json();
    return body.data.map((p) => p.id);
  };
  const [one, two] = [await ids(1), await ids(2)];
  expect(one.filter((id) => two.includes(id))).toEqual([]);
});

test('search returns only matching products', async ({ request }) => {
  const response = await request.get('/products/search', { params: { q: 'hammer' } });
  expect(response.ok()).toBeTruthy();
  const { data } = await response.json();
  expect(data.length).toBeGreaterThan(0);
  for (const product of data) expect(product.name).toMatch(/hammer/i);
});

test('an unknown product gives 404', async ({ request }) => {
  const response = await request.get('/products/999');
  expect(response.status()).toBe(404);
});
