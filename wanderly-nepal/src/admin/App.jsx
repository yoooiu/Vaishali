import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, sampleBookings, sampleReviews, sampleTours } from "./data";
import { adminLogin, adminLogout, approveReview, createCategory, createCollection, createTour, deleteBooking, deleteCategory, deleteCollection, deleteReview, fetchBookings, fetchCategories, fetchCollections, fetchReviews, fetchTours, hideReview, resolveApi, updateBookingStatus, updateCollection, updateTour, uploadTourImage } from "./api";
import { Sidebar } from "./components/Sidebar";
import { Overview } from "./pages/Overview";
import { Bookings } from "./pages/Bookings";
import { Reviews } from "./pages/Reviews";
import { TourDetails } from "./pages/TourDetails";
import { Tours } from "./pages/Tours";
import { EditTour } from "./pages/EditTour";
import { Collections } from "./pages/Collections";
import { EditCollection } from "./pages/EditCollection";
import { Categories } from "./pages/Categories";
import { Login } from "./pages/Login";

const TOKEN_KEY = "vaishali-admin-token";

const NEW_TOUR = {
  id: "",
  title: "",
  location: "",
  category: CATEGORIES[0] ?? "Mountain escapes",
  summary: "",
  description: "",
  highlights: [""],
  included: [""],
  departures: [""],
  seats: [10],
  price: 0,
  days: 4,
  group: 12,
  published: true,
};

const NEW_COLLECTION = {
  id: "",
  name: "",
  kicker: "Collection · 2 trips",
  title: "",
  image: "",
  imageAlt: "",
  description: "",
  bestTime: "",
  length: "",
  highlights: [""],
  published: true,
};
// Older admin builds kept added and hidden categories in this browser only.
// Move them into the database once, after the categories list loads.
const LEGACY_EXTRA_CATEGORIES_KEY = "admin-extra-categories";
const LEGACY_HIDDEN_CATEGORIES_KEY = "admin-hidden-categories";

async function migrateStoredCategories(authToken, list) {
  const rawExtra = localStorage.getItem(LEGACY_EXTRA_CATEGORIES_KEY);
  const rawHidden = localStorage.getItem(LEGACY_HIDDEN_CATEGORIES_KEY);
  if (!rawExtra && !rawHidden) return list;

  let current = [...list];
  let extras = [];
  let hidden = [];
  try {
    extras = rawExtra ? JSON.parse(rawExtra) : [];
  } catch {
    extras = [];
  }
  try {
    hidden = rawHidden ? JSON.parse(rawHidden) : [];
  } catch {
    hidden = [];
  }

  for (const item of Array.isArray(extras) ? extras : []) {
    const cleaned = String(item || "").trim();
    if (!cleaned) continue;
    if (current.some((category) => category.name.toLowerCase() === cleaned.toLowerCase())) continue;
    try {
      const saved = await createCategory(authToken, cleaned);
      current = [...current, saved];
    } catch (error) {
      if (error.status === 401) return list;
    }
  }

  for (const item of Array.isArray(hidden) ? hidden : []) {
    const cleaned = String(item || "").trim().toLowerCase();
    const match = current.find((category) => category.name.toLowerCase() === cleaned);
    if (!match) continue;
    try {
      await deleteCategory(authToken, match.id);
      current = current.filter((category) => category.id !== match.id);
    } catch {
      // The category is used by a tour, so it stays.
    }
  }

  localStorage.removeItem(LEGACY_EXTRA_CATEGORIES_KEY);
  localStorage.removeItem(LEGACY_HIDDEN_CATEGORIES_KEY);
  try {
    // Use the database list as the source of truth after the move.
    return await fetchCategories(authToken);
  } catch {
    return current;
  }
}

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "bookings") return { name: "bookings" };
  if (parts[0] === "reviews") return { name: "reviews" };
  if (parts[0] === "tours" && parts[1] === "new") return { name: "new" };
  if (parts[0] === "tours" && !parts[1]) return { name: "tours" };
  if (parts[0] === "collections" && parts[1] === "new") return { name: "new-collection" };
  if (parts[0] === "collections" && !parts[1]) return { name: "collections" };
  if (parts[0] === "categories") return { name: "categories" };
  if (parts[0] === "collections" && parts[1]) {
    return parts[2] === "edit"
      ? { name: "edit-collection", collectionId: parts[1] }
      : { name: "collection", collectionId: parts[1] };
  }
  if (parts[0] === "tours" && parts[1]) {
    return parts[2] === "edit"
      ? { name: "edit", tourId: parts[1] }
      : { name: "tour", tourId: parts[1] };
  }
  return { name: "overview" };
}

function cloneTours() {
  return sampleTours.map((tour) => ({
    ...tour,
    highlights: [...tour.highlights],
    departures: [...tour.departures],
    seats: [...tour.seats],
    included: [...tour.included],
  }));
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [loginError, setLoginError] = useState("");
  const [dbCategories, setDbCategories] = useState([]);
  const [categoriesConnected, setCategoriesConnected] = useState(false);
  const [tours, setTours] = useState(cloneTours);
  const categories = useMemo(() => {
    const byKey = new Map();
    const add = (item) => {
      const cleaned = String(item || "").trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (!byKey.has(key)) byKey.set(key, cleaned);
    };
    if (!categoriesConnected) CATEGORIES.forEach(add);
    dbCategories.forEach((category) => add(category.name));
    tours.forEach((tour) => add(tour.category));
    return [...byKey.values()];
  }, [tours, dbCategories, categoriesConnected]);
  const [collections, setCollections] = useState([]);
  const [bookings, setBookings] = useState(sampleBookings);
  const [reviews, setReviews] = useState(sampleReviews);
  const [connected, setConnected] = useState(false);
  const [toursConnected, setToursConnected] = useState(false);
  const [collectionsConnected, setCollectionsConnected] = useState(false);
  const [reviewsConnected, setReviewsConnected] = useState(false);
  const [toast, setToast] = useState("");
  const [apiSource, setApiSource] = useState("");
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const toastTimer = useRef(null);

  useEffect(() => {
    let alive = true;
    resolveApi().then(({ source }) => {
      if (alive) setApiSource(source);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  }, []);

  const endSession = useCallback((message = "") => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setConnected(false);
    setToursConnected(false);
    setBookings(sampleBookings);
    setReviews(sampleReviews);
    setTours(cloneTours());
    setCollections([]);
    setDbCategories([]);
    setCategoriesConnected(false);
    setLoading(false);
    setLoginError(message);
  }, []);

  const loadData = useCallback(async (authToken) => {
    setLoading(true);
    const [bookingsResult, toursResult, reviewsResult, collectionsResult, categoriesResult] = await Promise.allSettled([
      fetchBookings(authToken),
      fetchTours(authToken),
      fetchReviews(authToken),
      fetchCollections(authToken),
      fetchCategories(authToken),
    ]);

    const authFailed = [bookingsResult, toursResult].some(
      (result) => result.status === "rejected" && result.reason?.status === 401
    );
    if (authFailed) {
      setLoading(false);
      endSession("Your session ended. Log in again.");
      return false;
    }

    if (bookingsResult.status === "fulfilled") {
      setBookings(bookingsResult.value);
      setConnected(true);
    } else {
      setConnected(false);
    }

    if (toursResult.status === "fulfilled") {
      setTours(toursResult.value);
      setToursConnected(true);
    } else {
      setToursConnected(false);
    }

    if (reviewsResult.status === "fulfilled") {
      setReviews(reviewsResult.value);
      setReviewsConnected(true);
    } else {
      setReviewsConnected(false);
    }

    if (collectionsResult.status === "fulfilled") {
      setCollections(collectionsResult.value);
      setCollectionsConnected(true);
    } else {
      setCollectionsConnected(false);
    }

    if (categoriesResult.status === "fulfilled") {
      const list = await migrateStoredCategories(authToken, categoriesResult.value);
      setDbCategories(list);
      setCategoriesConnected(true);
    } else {
      setDbCategories([]);
      setCategoriesConnected(false);
    }

    setLoading(false);
    return true;
  }, [endSession]);

  useEffect(() => {
    if (token) loadData(token);
  }, [token, loadData]);

  const refreshBookings = useCallback(async () => {
    if (!token) return;
    try {
      const list = await fetchBookings(token);
      setBookings(list);
      setConnected(true);
    } catch (error) {
      if (error.status === 401) {
        endSession("Your session ended. Log in again.");
      }
    }
  }, [token, endSession]);

  // New bookings made on the home page show up without a manual page reload.
  useEffect(() => {
    if (!token) return;
    const tick = () => {
      if (document.visibilityState === "visible") refreshBookings();
    };
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    const timer = window.setInterval(tick, 15000);
    return () => {
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
      window.clearInterval(timer);
    };
  }, [token, refreshBookings]);

  useEffect(() => {
    if (token && route.name === "bookings") refreshBookings();
  }, [token, route.name, refreshBookings]);

  const handleLogin = useCallback(
    async (username, password) => {
      setLoginError("");
      try {
        const result = await adminLogin(username, password);
        localStorage.setItem(TOKEN_KEY, result.token);
        setLoading(true);
        setToken(result.token);
        await loadData(result.token);
        return true;
      } catch (error) {
        setLoginError(error.message || "Could not log in.");
        return false;
      }
    },
    [loadData]
  );

  const handleLogout = useCallback(async () => {
    if (!window.confirm("Log out of the admin panel?")) return;
    const current = token;
    endSession("");
    await adminLogout(current);
  }, [token, endSession]);

  const changeBookingStatus = useCallback(
    async (id, status) => {
      const booking = bookings.find((item) => item.id === id);
      const label = booking ? `booking from ${booking.guest}` : "this booking";
      if (!window.confirm(`Change the status of ${label} to ${status}?`)) return;
      try {
        const updated = await updateBookingStatus(token, id, status);
        setBookings((list) => list.map((booking) => (booking.id === id ? updated : booking)));
        setConnected(true);
        showToast(`Booking marked ${status}.`);
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not update booking.");
      }
    },
    [showToast, token, endSession, bookings]
  );

  const removeBooking = useCallback(
    async (id) => {
      const booking = bookings.find((item) => item.id === id);
      if (!window.confirm(`Delete the booking from ${booking?.guest ?? "this guest"}?`)) return;
      try {
        await deleteBooking(token, id);
        setBookings((list) => list.filter((item) => item.id !== id));
        setConnected(true);
        showToast("Booking deleted.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not delete booking.");
      }
    },
    [bookings, token, endSession, showToast]
  );

  const removeReview = useCallback(
    async (id) => {
      const review = reviews.find((item) => item.id === id);
      if (!window.confirm(`Delete the review from ${review?.name ?? "this guest"}?`)) return;
      try {
        await deleteReview(token, id);
        setReviews((list) => list.filter((item) => item.id !== id));
        setReviewsConnected(true);
        showToast("Review deleted.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not delete review.");
      }
    },
    [reviews, token, endSession, showToast]
  );

  const approveReview = useCallback(
    async (id) => {
      try {
        await approveReview(token, id);
        setReviews((list) => list.map((item) => item.id === id ? { ...item, IsApproved: true } : item));
        setReviewsConnected(true);
        showToast("Review approved.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not approve review.");
      }
    },
    [token, endSession, showToast]
  );

  const hideReview = useCallback(
    async (id) => {
      try {
        await hideReview(token, id);
        setReviews((list) => list.map((item) => item.id === id ? { ...item, IsApproved: false } : item));
        setReviewsConnected(true);
        showToast("Review hidden.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not hide review.");
      }
    },
    [token, endSession, showToast]
  );

  const saveTour = useCallback(
    async (updated) => {
      try {
        const saved = await updateTour(token, updated.id, updated);
        setTours((list) => list.map((tour) => (tour.id === saved.id ? { ...tour, ...saved } : tour)));
        setToursConnected(true);
        showToast("Tour saved. The home page shows this change.");
        window.location.hash = `#/tours/${saved.id}`;
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not save tour.");
      }
    },
    [showToast, token, endSession]
  );

  const uploadImage = useCallback(
    async (file) => {
      try {
        const result = await uploadTourImage(token, file);
        return result.url;
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
        }
        throw error;
      }
    },
    [token, endSession]
  );

  const addTour = useCallback(
    async (newTour) => {
      try {
        const saved = await createTour(token, newTour);
        setTours((list) => [...list, saved]);
        setToursConnected(true);
        showToast("Tour created. The home page shows this tour.");
        window.location.hash = `#/tours/${saved.id}`;
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not create tour.");
      }
    },
    [showToast, token, endSession]
  );

  const saveCollection = useCallback(
    async (updated) => {
      try {
        const saved = await updateCollection(token, updated.id, updated);
        setCollections((list) => list.map((item) => (item.id === saved.id ? { ...item, ...saved } : item)));
        setCollectionsConnected(true);
        showToast("Collection saved. The home page shows this change.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not save collection.");
      }
    },
    [showToast, token, endSession]
  );

  const addCategory = useCallback(
    async (name) => {
      const cleaned = String(name || "").trim();
      if (!cleaned) return false;
      const exists = categories.some((item) => String(item || "").trim().toLowerCase() === cleaned.toLowerCase());
      if (exists) {
        showToast(`Category "${cleaned}" already exists.`);
        return false;
      }
      try {
        const saved = await createCategory(token, cleaned);
        setDbCategories((list) => [...list.filter((item) => item.id !== saved.id), saved]);
        setCategoriesConnected(true);
        showToast(`Category "${saved.name}" added.`);
        return true;
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return false;
        }
        if (error.status === 409) {
          // Another admin may have added it. Reload the list from the database.
          try {
            setDbCategories(await fetchCategories(token));
            setCategoriesConnected(true);
          } catch {
            // Keep the current list.
          }
        }
        showToast(error.message || "Could not add category.");
        return false;
      }
    },
    [showToast, categories, token, endSession]
  );

  const removeCategory = useCallback(
    async (name) => {
      const cleaned = String(name || "").trim();
      if (!cleaned) return;
      const lower = cleaned.toLowerCase();
      const usedCount = tours.filter(
        (tour) => String(tour.category || "").trim().toLowerCase() === lower
      ).length;
      if (usedCount > 0) {
        showToast(
          `Cannot remove "${cleaned}": ${usedCount} tour${usedCount === 1 ? "" : "s"} use it. Reassign those tours first.`
        );
        return;
      }
      const match = dbCategories.find((item) => String(item.name || "").trim().toLowerCase() === lower);
      if (!match) {
        showToast(`Cannot remove "${cleaned}": it is not saved in the database.`);
        return;
      }
      try {
        await deleteCategory(token, match.id);
        setDbCategories((list) => list.filter((item) => item.id !== match.id));
        showToast(`Category "${match.name}" removed.`);
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        if (error.status === 404) {
          setDbCategories((list) => list.filter((item) => item.id !== match.id));
        }
        showToast(error.message || "Could not remove category.");
      }
    },
    [showToast, tours, dbCategories, token, endSession]
  );

  const addCollection = useCallback(
    async (newCollection) => {
      try {
        const saved = await createCollection(token, newCollection);
        setCollections((list) => [...list, saved]);
        setCollectionsConnected(true);
        showToast("Collection created. The home page shows this collection.");
        window.location.hash = `#/collections`;
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not create collection.");
      }
    },
    [showToast, token, endSession]
  );

  const removeCollection = useCallback(
    async (id) => {
      const collection = collections.find((item) => item.id === id);
      if (!window.confirm(`Delete the collection “${collection?.name ?? "this collection"}”?`)) return;
      try {
        await deleteCollection(token, id);
        setCollections((list) => list.filter((item) => item.id !== id));
        setCollectionsConnected(true);
        showToast("Collection deleted.");
      } catch (error) {
        if (error.status === 401) {
          endSession("Your session ended. Log in again.");
          return;
        }
        showToast(error.message || "Could not delete collection.");
      }
    },
    [collections, token, endSession, showToast]
  );

  if (!token) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
          <span
            className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-muted-foreground">Loading tours and bookings…</p>
        </div>
      </div>
    );
  }

  const activeTourId = route.tourId ?? tours[0]?.id;
  const activeTour = tours.find((tour) => tour.id === activeTourId);
  const activeCollectionId = route.collectionId ?? collections[0]?.id;
  const activeCollection = collections.find((collection) => collection.id === activeCollectionId);

  let activeNav = "overview";
  if (route.name === "bookings") activeNav = "bookings";
  if (route.name === "reviews") activeNav = "reviews";
  if (route.name === "tour" || route.name === "edit" || route.name === "new" || route.name === "tours") activeNav = "tours";
  if (route.name === "collection" || route.name === "edit-collection" || route.name === "new-collection" || route.name === "collections") activeNav = "collections";
  if (route.name === "categories") activeNav = "categories";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      <Sidebar
        active={activeNav}
        counts={{ tours: tours.length, collections: collections.length, categories: categories.length, bookings: bookings.length, reviews: reviews.length }}
        connected={connected}
        apiSource={apiSource}
        onInfo={showToast}
        onLogout={handleLogout}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {route.name === "overview" ? (
          <Overview tours={tours} bookings={bookings} connected={connected} onInfo={showToast} />
        ) : null}

        {route.name === "bookings" ? (
          <Bookings
            tours={tours}
            bookings={bookings}
            connected={connected}
            onStatusChange={changeBookingStatus}
            onDelete={removeBooking}
            onInfo={showToast}
          />
        ) : null}

        {route.name === "reviews" ? (
          <Reviews
            reviews={reviews}
            connected={reviewsConnected}
            onDelete={removeReview}
            onApprove={approveReview}
            onHide={hideReview}
          />
        ) : null}

        {route.name === "tours" ? <Tours tours={tours} bookings={bookings} connected={toursConnected} /> : null}

        {route.name === "collections" ? (
          <Collections collections={collections} connected={collectionsConnected} onDelete={removeCollection} />
        ) : null}

        {route.name === "categories" ? (
          <Categories
            categories={categories}
            tourCategories={tours.map((tour) => tour.category)}
            onAdd={addCategory}
            onRemove={removeCategory}
            connected={categoriesConnected}
          />
        ) : null}

        {route.name === "new-collection" ? (
          <EditCollection
            key="new-collection"
            mode="new"
            collection={NEW_COLLECTION}
            categories={categories}
            connected={collectionsConnected}
            onSave={addCollection}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}

        {(route.name === "edit-collection" || route.name === "collection") && activeCollection ? (
          <EditCollection
            key={activeCollection.id}
            collection={activeCollection}
            categories={categories}
            connected={collectionsConnected}
            onSave={saveCollection}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}

        {route.name === "tour" ? <TourDetails tour={activeTour} bookings={bookings} /> : null}

        {route.name === "new" ? (
          <EditTour
            key="new"
            mode="new"
            tour={NEW_TOUR}
            categories={categories}
            connected={toursConnected}
            onAddCategory={addCategory}
            onSave={addTour}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}

        {route.name === "edit" && activeTour ? (
          <EditTour
            key={activeTour.id}
            tour={activeTour}
            categories={categories}
            connected={toursConnected}
            onAddCategory={addCategory}
            onSave={saveTour}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}
      </div>

      {toast ? (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 max-w-[320px] rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium shadow-lg lg:right-6 lg:bottom-6"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
