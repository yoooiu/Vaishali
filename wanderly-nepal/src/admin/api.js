const LIVE_API_BASE = "https://aquanepal-demo.runasp.net";
const API_BASE = (
  import.meta.env.VITE_API_BASE ??
  (window.location.protocol === "https:" ? LIVE_API_BASE : "http://127.0.0.1:5080")
).replace(/\/$/, "");

async function request(path, { token, ...options } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, { headers, ...options });

  if (!response.ok) {
    let message = `Backend error (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      // Keep the default message if the body is not JSON.
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

export function adminLogin(username, password) {
  return request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function adminLogout(token) {
  return request("/api/admin/logout", { method: "POST", token }).catch(() => null);
}

export function fetchBookings(token) {
  return request("/api/bookings", { token });
}

export function updateBookingStatus(token, id, status) {
  return request(`/api/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ status }),
  });
}

export function fetchTours(token) {
  return request("/api/tours", { token });
}

export function createTour(token, tour) {
  return request("/api/tours", {
    method: "POST",
    token,
    body: JSON.stringify({
      title: tour.title,
      category: tour.category,
      location: tour.location,
      summary: tour.summary,
      highlights: tour.highlights,
      departures: tour.departures,
      seats: tour.seats,
      price: tour.price,
      days: tour.days,
      group: tour.group,
      published: tour.published,
    }),
  });
}

export function updateTour(token, id, tour) {
  return request(`/api/tours/${encodeURIComponent(id)}`, {
    method: "PUT",
    token,
    body: JSON.stringify({
      title: tour.title,
      category: tour.category,
      location: tour.location,
      summary: tour.summary,
      highlights: tour.highlights,
      departures: tour.departures,
      seats: tour.seats,
      price: tour.price,
      days: tour.days,
      group: tour.group,
      published: tour.published,
    }),
  });
}
