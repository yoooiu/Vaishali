const LIVE_API_BASE = "https://aquanepal-demo.runasp.net";
const LOCAL_API_BASE = "http://127.0.0.1:5080";

let apiPromise = null;

async function pickApi() {
  const override = import.meta.env.VITE_API_BASE;
  if (override) return { base: override.replace(/\/$/, ""), source: "custom" };
  if (window.location.protocol !== "https:") return { base: LOCAL_API_BASE, source: "local" };

  // Hosted (HTTPS) page: use the local API when it runs on this computer.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    const response = await fetch(`${LOCAL_API_BASE}/api/health`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (response.ok) return { base: LOCAL_API_BASE, source: "local" };
  } catch {
    // Local API is not running here. Use the online API.
  } finally {
    clearTimeout(timer);
  }
  return { base: LIVE_API_BASE, source: "online" };
}

export function resolveApi() {
  if (!apiPromise) apiPromise = pickApi();
  return apiPromise;
}

async function request(path, { token, ...options } = {}) {
  const { base } = await resolveApi();
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${base}${path}`, { headers, ...options });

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

export function fetchCategories(token) {
  return request("/api/categories", { token });
}

export function createCategory(token, name) {
  return request("/api/categories", {
    method: "POST",
    token,
    body: JSON.stringify({ name }),
  });
}

export function deleteCategory(token, id) {
  return request(`/api/categories/${encodeURIComponent(id)}`, { method: "DELETE", token });
}

export function updateBookingStatus(token, id, status) {
  return request(`/api/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ status }),
  });
}

export function deleteBooking(token, id) {
  return request(`/api/bookings/${encodeURIComponent(id)}`, { method: "DELETE", token });
}

export function fetchTours(token) {
  return request("/api/tours", { token });
}

export function fetchReviews(token) {
  return request("/api/reviews", { token });
}

export function fetchCollections(token) {
  return request("/api/collections", { token });
}

export function fetchCollection(token, id) {
  return request(`/api/collections/${encodeURIComponent(id)}`, { token });
}

export function createCollection(token, collection) {
  return request("/api/collections", {
    method: "POST",
    token,
    body: JSON.stringify({
      name: collection.name,
      kicker: collection.kicker,
      title: collection.title,
      image: collection.image || undefined,
      imageAlt: collection.imageAlt,
      description: collection.description || "",
      bestTime: collection.bestTime,
      length: collection.length,
      highlights: collection.highlights,
      published: collection.published,
    }),
  });
}

export function updateCollection(token, id, collection) {
  return request(`/api/collections/${encodeURIComponent(id)}`, {
    method: "PUT",
    token,
    body: JSON.stringify({
      name: collection.name,
      kicker: collection.kicker,
      title: collection.title,
      image: collection.image || undefined,
      imageAlt: collection.imageAlt,
      description: collection.description || "",
      bestTime: collection.bestTime,
      length: collection.length,
      highlights: collection.highlights,
      published: collection.published,
    }),
  });
}

export function deleteCollection(token, id) {
  return request(`/api/collections/${encodeURIComponent(id)}`, { method: "DELETE", token });
}

export function deleteReview(token, id) {
  return request(`/api/reviews/${encodeURIComponent(id)}`, { method: "DELETE", token });
}

export function approveReview(token, id) {
  return request(`/api/reviews/${encodeURIComponent(id)}/approve`, { method: "POST", token });
}

export function hideReview(token, id) {
  return request(`/api/reviews/${encodeURIComponent(id)}/hide`, { method: "POST", token });
}

export async function uploadTourImage(token, file) {
  const { base } = await resolveApi();
  const form = new FormData();
  form.append("file", file);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${base}/api/admin/uploads`, {
    method: "POST",
    headers,
    body: form,
  });

  if (!response.ok) {
    let message = `Upload error (${response.status})`;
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

  return response.json();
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
      description: tour.description || "",
      highlights: tour.highlights,
      included: tour.included || [],
      departures: tour.departures,
      seats: tour.seats,
      price: tour.price,
      days: tour.days,
      group: tour.group,
      published: tour.published,
      image: tour.image || undefined,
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
      description: tour.description || "",
      highlights: tour.highlights,
      included: tour.included || [],
      departures: tour.departures,
      seats: tour.seats,
      price: tour.price,
      days: tour.days,
      group: tour.group,
      published: tour.published,
      image: tour.image || undefined,
    }),
  });
}
