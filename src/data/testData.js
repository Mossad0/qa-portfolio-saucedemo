/**
 * Test data for the public demo sites used in this project.
 * The accounts below are the published demo accounts of saucedemo.com and the
 * public credentials of restful-booker. They are not secrets.
 */

const USERS = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
  problem: { username: 'problem_user', password: 'secret_sauce' },
};

const PRODUCTS = {
  backpack: { slug: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { slug: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { slug: 'sauce-labs-bolt-t-shirt', name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
};

const CUSTOMER = {
  firstName: 'Mona',
  lastName: 'Sayed',
  postalCode: '11511',
};

/** Unique guest name so API tests never collide with data other people created. */
function uniqueGuest() {
  const suffix = Date.now().toString(36).slice(-6);
  return { firstname: `Test${suffix}`, lastname: 'Guest' };
}

/** A complete booking payload for POST /booking. */
function buildBooking(overrides = {}) {
  const guest = uniqueGuest();
  return {
    firstname: guest.firstname,
    lastname: guest.lastname,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

module.exports = { USERS, PRODUCTS, CUSTOMER, buildBooking, uniqueGuest };
