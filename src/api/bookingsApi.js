/**
 * Thin wrapper around the restful-booker endpoints used in this project.
 * Each method returns the raw Playwright APIResponse so tests can assert on
 * status codes, headers and body without hiding anything.
 *
 * Auth: POST /auth returns a token. Write requests send it as a cookie
 * (`Cookie: token=<token>`), which is the documented way for this service.
 */
class BookingsApi {
  constructor(request) {
    this.request = request;
  }

  ping() {
    return this.request.get('/ping');
  }

  async createToken(username = 'admin', password = 'password123') {
    const response = await this.request.post('/auth', { data: { username, password } });
    const body = await response.json();
    return body.token;
  }

  createBooking(booking) {
    return this.request.post('/booking', { data: booking });
  }

  getBooking(id) {
    return this.request.get(`/booking/${id}`);
  }

  listBookings() {
    return this.request.get('/booking');
  }

  filterBookings({ firstname, lastname }) {
    const query = new URLSearchParams({ firstname, lastname }).toString();
    return this.request.get(`/booking?${query}`);
  }

  updateBooking(id, booking, token) {
    return this.request.put(`/booking/${id}`, {
      data: booking,
      headers: { Cookie: `token=${token}` },
    });
  }

  patchBooking(id, partialBooking, token) {
    return this.request.patch(`/booking/${id}`, {
      data: partialBooking,
      headers: { Cookie: `token=${token}` },
    });
  }

  deleteBooking(id, token) {
    return this.request.delete(`/booking/${id}`, {
      headers: { Cookie: `token=${token}` },
    });
  }
}

module.exports = { BookingsApi };
