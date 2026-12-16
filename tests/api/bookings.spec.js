const { test, expect } = require('@playwright/test');
const { BookingsApi } = require('../../src/api/bookingsApi');
const { expectSchema } = require('../../src/api/schemaValidator');
const {
  bookingSchema,
  createBookingResponseSchema,
  authResponseSchema,
  bookingIdListSchema,
} = require('../../src/schemas/booking');
const { buildBooking, uniqueGuest } = require('../../src/data/testData');

/**
 * API tests for restful-booker (https://restful-booker.herokuapp.com).
 * This is a public practice API: it is shared with everyone, so every test
 * creates its own booking and deletes it again afterwards.
 */
let api;
let createdIds;

test.beforeEach(async ({ request }) => {
  api = new BookingsApi(request);
  createdIds = [];
});

test.afterEach(async () => {
  if (createdIds.length === 0) {
    return;
  }
  const token = await api.createToken();
  for (const id of createdIds) {
    await api.deleteBooking(id, token);
  }
});

/** Creates a booking, remembers it for cleanup and returns the response body. */
async function createBooking(payload = buildBooking()) {
  const response = await api.createBooking(payload);
  expect(response.status()).toBe(200);

  const body = await response.json();
  expectSchema(createBookingResponseSchema, body, 'POST /booking');
  expect(body.bookingid).toBeGreaterThan(0);
  createdIds.push(body.bookingid);
  return body;
}

test.describe('Health and authentication', () => {
  test('TC-API-01 GET /ping confirms the service is up @smoke', async () => {
    const response = await api.ping();

    expect(response.status()).toBe(201);
    expect(await response.text()).toBe('Created');
  });

  test('TC-API-02 POST /auth with valid credentials returns a token', async () => {
    const response = await api.request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expectSchema(authResponseSchema, body, 'POST /auth');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('TC-API-03 POST /auth with a wrong password returns no token', async () => {
    const response = await api.request.post('/auth', {
      data: { username: 'admin', password: 'wrong_password' },
    });

    // Documented behaviour of this service: the status stays 200 and the body
    // carries the reason instead of a token.
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ reason: 'Bad credentials' });
    expect(body.token).toBeUndefined();
  });
});

test.describe('Booking lifecycle', () => {
  test('TC-API-04 POST /booking creates a booking that can be read back', async () => {
    const payload = buildBooking({ additionalneeds: 'Late checkout' });
    const created = await createBooking(payload);

    expect(created.booking).toEqual(payload);

    const response = await api.getBooking(created.bookingid);
    expect(response.status()).toBe(200);
    const booking = await response.json();
    expectSchema(bookingSchema, booking, 'GET /booking/{id}');
    expect(booking).toEqual(payload);
  });

  test('TC-API-05 PUT /booking/:id replaces all fields of a booking', async () => {
    const created = await createBooking();
    const token = await api.createToken();

    const updated = buildBooking({
      totalprice: 250,
      depositpaid: false,
      bookingdates: { checkin: '2027-02-01', checkout: '2027-02-05' },
      additionalneeds: 'Airport pickup',
    });

    const updateResponse = await api.updateBooking(created.bookingid, updated, token);
    expect(updateResponse.status()).toBe(200);
    expectSchema(bookingSchema, await updateResponse.json(), 'PUT /booking/{id}');

    const readResponse = await api.getBooking(created.bookingid);
    expect(await readResponse.json()).toEqual(updated);
  });

  test('TC-API-06 PATCH /booking/:id changes one field and leaves the rest untouched', async () => {
    const created = await createBooking();
    const token = await api.createToken();

    const patchResponse = await api.patchBooking(created.bookingid, { totalprice: 300 }, token);
    expect(patchResponse.status()).toBe(200);

    const booking = await (await api.getBooking(created.bookingid)).json();
    expectSchema(bookingSchema, booking, 'GET after PATCH');
    expect(booking.totalprice).toBe(300);
    expect(booking.firstname).toBe(created.booking.firstname);
    expect(booking.bookingdates).toEqual(created.booking.bookingdates);
  });

  test('TC-API-07 DELETE /booking/:id removes the booking', async () => {
    const created = await createBooking();
    const token = await api.createToken();

    const deleteResponse = await api.deleteBooking(created.bookingid, token);
    expect(deleteResponse.status()).toBe(201);

    const readResponse = await api.getBooking(created.bookingid);
    expect(readResponse.status()).toBe(404);
  });

  test('TC-API-08 GET /booking/:id returns 404 for an unknown booking', async () => {
    const response = await api.getBooking(99999999);

    expect(response.status()).toBe(404);
  });

  test('TC-API-09 GET /booking?firstname=&lastname= finds the booking of one guest', async () => {
    const guest = uniqueGuest();
    const created = await createBooking({ ...buildBooking(), ...guest });

    const response = await api.filterBookings(guest);
    expect(response.status()).toBe(200);

    const matches = await response.json();
    expectSchema(bookingIdListSchema, matches, 'GET /booking?firstname=&lastname=');

    const ids = matches.map((item) => item.bookingid);
    expect(ids).toContain(created.bookingid);
    expect(matches.length).toBe(1);
  });
});

test.describe('Authorisation', () => {
  test('TC-API-10 PUT /booking/:id without a token is refused', async ({ request }) => {
    const created = await createBooking();

    const response = await request.put(`/booking/${created.bookingid}`, {
      data: buildBooking(),
    });

    expect(response.status()).toBe(403);
    expect(await response.text()).toBe('Forbidden');
  });
});
