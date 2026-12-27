import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, sampleBookings, sampleTours } from "./data";
import { adminLogin, adminLogout, createTour, fetchBookings, fetchTours, resolveApi, updateBookingStatus, updateTour, uploadTourImage } from "./api";
import { Sidebar } from "./components/Sidebar";
import { Overview } from "./pages/Overview";
import { Bookings } from "./pages/Bookings";
import { TourDetails } from "./pages/TourDetails";
import { Tours } from "./pages/Tours";
import { EditTour } from "./pages/EditTour";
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

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "bookings") return { name: "bookings" };
  if (parts[0] === "tours" && parts[1] === "new") return { name: "new" };
  if (parts[0] === "tours" && !parts[1]) return { name: "tours" };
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
  const [tours, setTours] = useState(cloneTours);
  const [bookings, setBookings] = useState(sampleBookings);
  const [connected, setConnected] = useState(false);
  const [toursConnected, setToursConnected] = useState(false);
  const [toast, setToast] = useState("");
  const [apiSource, setApiSource] = useState("");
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
    setTours(cloneTours());
    setLoginError(message);
  }, []);

  const loadData = useCallback(async (authToken) => {
    const [bookingsResult, toursResult] = await Promise.allSettled([
      fetchBookings(authToken),
      fetchTours(authToken),
    ]);

    const authFailed = [bookingsResult, toursResult].some(
      (result) => result.status === "rejected" && result.reason?.status === 401
    );
    if (authFailed) {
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

    return true;
  }, [endSession]);

  useEffect(() => {
    if (token) loadData(token);
  }, [token, loadData]);

  const handleLogin = useCallback(
    async (username, password) => {
      setLoginError("");
      try {
        const result = await adminLogin(username, password);
        localStorage.setItem(TOKEN_KEY, result.token);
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
    const current = token;
    endSession("");
    await adminLogout(current);
  }, [token, endSession]);

  const changeBookingStatus = useCallback(
    async (id, status) => {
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
    [showToast, token, endSession]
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

  if (!token) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  const activeTourId = route.tourId ?? tours[0]?.id;
  const activeTour = tours.find((tour) => tour.id === activeTourId);

  let activeNav = "overview";
  if (route.name === "bookings") activeNav = "bookings";
  if (route.name === "tours" || route.name === "tour" || route.name === "edit" || route.name === "new") activeNav = "tours";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      <Sidebar
        active={activeNav}
        counts={{ tours: tours.length, bookings: bookings.length }}
        connected={connected}
        apiSource={apiSource}
        onInfo={showToast}
        onLogout={handleLogout}
      />

      <main className="flex min-h-screen min-w-0 flex-1 flex-col">
        {route.name === "overview" ? (
          <Overview tours={tours} bookings={bookings} connected={connected} onInfo={showToast} />
        ) : null}

        {route.name === "bookings" ? (
          <Bookings
            tours={tours}
            bookings={bookings}
            connected={connected}
            onStatusChange={changeBookingStatus}
            onInfo={showToast}
          />
        ) : null}

        {route.name === "tours" ? (
          <Tours tours={tours} bookings={bookings} connected={connected} onInfo={showToast} />
        ) : null}

        {route.name === "tour" ? <TourDetails tour={activeTour} bookings={bookings} /> : null}

        {route.name === "new" ? (
          <EditTour
            key="new"
            mode="new"
            tour={NEW_TOUR}
            categories={CATEGORIES}
            connected={toursConnected}
            onSave={addTour}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}

        {route.name === "edit" && activeTour ? (
          <EditTour
            key={activeTour.id}
            tour={activeTour}
            categories={CATEGORIES}
            connected={toursConnected}
            onSave={saveTour}
            onUpload={uploadImage}
            onInfo={showToast}
          />
        ) : null}
      </main>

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
