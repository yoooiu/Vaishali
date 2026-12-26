/* =========================================================
   Vaishali Holidays — frontend demo logic
   ========================================================= */

const LIVE_API_BASE = 'https://aquanepal-demo.runasp.net';
const LOCAL_API_BASE = 'http://127.0.0.1:5080';
let apiBasePromise = null;

function resolveApiBase() {
  if (!apiBasePromise) {
    apiBasePromise = (async () => {
      const override = import.meta.env.VITE_API_BASE;
      if (override) return override.replace(/\/$/, '');
      if (window.location.protocol !== 'https:') return LOCAL_API_BASE;

      // Hosted (HTTPS) page: use the local API when it runs on this computer.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1200);
      try {
        const response = await fetch(`${LOCAL_API_BASE}/api/health`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (response.ok) return LOCAL_API_BASE;
      } catch {
        // Local API is not running here. Use the online API.
      } finally {
        clearTimeout(timer);
      }
      return LIVE_API_BASE;
    })();
  }
  return apiBasePromise;
}

let tours = [
  {
    id: 'pokhara-lakeside',
    title: 'Pokhara Lakeside & Sunrise',
    location: 'Pokhara, Gandaki',
    category: 'Mountain escapes',
    days: 4,
    price: 18500,
    rating: 4.9,
    reviews: 214,
    badge: 'Most loved',
    group: 12,
    nextDeparture: 'Jan 9, 2027',
    departures: ['Jan 9, 2027', 'Feb 6, 2027', 'Mar 13, 2027'],
    months: [1, 2, 3, 4, 5, 9, 10, 11, 12],
    image: '/images/pokhara-600.webp',
    imageLarge: '/images/pokhara-800.webp',
    imageW: 800,
    imageH: 505,
    imageAlt: 'Wooden boats resting on calm Phewa Lake with green hills reflected in the water, Pokhara',
    summary: 'Lakeside mornings, a Sarangkot sunrise and a slow boat ride across Phewa.',
    description:
      'The Pokhara that locals love: sunrise from Sarangkot, breakfast by the lake and an easy day trip to Davis Falls and Gupteshwor Cave. No rush, no checklists.',
    highlights: [
      'Watch the Annapurna range glow from Sarangkot at dawn',
      'Row a colourful boat across Phewa Lake',
      'See Davis Falls and the cave temple of Gupteshwor Mahadev',
      'Spend a free afternoon in Lakeside’s cafés and bookshops',
    ],
    included: ['3 nights lakeside hotel', 'Private tourist bus from Kathmandu', 'Daily breakfast', 'Local host & guide'],
  },
  {
    id: 'poonhill-trek',
    title: 'Ghorepani Poon Hill Trek',
    location: 'Ghorepani, Annapurna',
    category: 'Mountain escapes',
    days: 5,
    price: 24500,
    rating: 4.9,
    reviews: 97,
    badge: 'Guide’s pick',
    group: 10,
    nextDeparture: 'Mar 7, 2027',
    departures: ['Mar 7, 2027', 'Mar 21, 2027', 'Apr 11, 2027'],
    months: [3, 4, 5, 10, 11],
    image: '/images/poonhill-600.webp',
    imageLarge: '/images/poonhill-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'Sunrise lighting the snow peaks of the Annapurna range seen from Poon Hill',
    summary: 'Rhododendron forests, stone staircases and a sunrise above the clouds at Poon Hill.',
    description:
      'Nepal’s classic short trek, paced for first-time trekkers. We climb through rhododendron and stone villages, sleep in cozy teahouses and reach Poon Hill for first light.',
    highlights: [
      'Watch sunrise paint Annapurna South and Machhapuchhre from Poon Hill',
      'Walk through blooming rhododendron forests in spring',
      'Spend two nights in traditional Gurung villages',
      'Trek with a licensed Nepali guide and porter support',
    ],
    included: ['Licensed trekking guide', 'Teahouse stays', 'TIMS card & permits', 'All meals on trek'],
  },
  {
    id: 'kathmandu-heritage',
    title: 'Kathmandu Valley Heritage Walk',
    location: 'Kathmandu, Patan & Bhaktapur',
    category: 'Culture & heritage',
    days: 3,
    price: 12900,
    rating: 4.8,
    reviews: 156,
    badge: 'Weekend favorite',
    group: 10,
    nextDeparture: 'Jan 16, 2027',
    departures: ['Jan 16, 2027', 'Feb 20, 2027', 'Mar 20, 2027'],
    months: [1, 2, 3, 4, 5, 9, 10, 11, 12],
    image: '/images/kathmandu-600.webp',
    imageLarge: '/images/kathmandu-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'Temples and brick squares of Bhaktapur Durbar Square with people walking in warm afternoon light',
    summary: 'Durbar squares, hidden courtyards and a Newari feast in the old city.',
    description:
      'Three days across the valley’s three royal cities, with a local historian who knows which courtyards are open and where the best juju dhau is hiding.',
    highlights: [
      'Explore Bhaktapur’s temples and pottery squares with a local historian',
      'Join the evening kora around Boudhanath Stupa',
      'Taste Newari classics in a restored courtyard home',
      'Wander Patan’s back lanes and hidden bahals',
    ],
    included: ['2 nights boutique stay', 'Local historian', 'Monument entry fees', 'All local transfers'],
  },
  {
    id: 'lumbini-palpa',
    title: 'Lumbini & Palpa Heritage Trail',
    location: 'Lumbini & Palpa, Lumbini Province',
    category: 'Culture & heritage',
    days: 4,
    price: 16800,
    rating: 4.8,
    reviews: 84,
    badge: 'Family friendly',
    group: 12,
    nextDeparture: 'Feb 12, 2027',
    departures: ['Feb 12, 2027', 'Mar 12, 2027', 'Nov 5, 2027'],
    months: [1, 2, 3, 10, 11, 12],
    image: '/images/lumbini-600.webp',
    imageLarge: '/images/lumbini-800.webp',
    imageW: 800,
    imageH: 534,
    imageAlt: 'The white World Peace Pagoda in Lumbini surrounded by green lawns under a blue sky',
    summary: 'Quiet gardens, ancient ruins and hill-town sunsets — Nepal’s gentle south.',
    description:
      'Start in the peaceful gardens of Lumbini, then climb to Palpa’s lantern-lit lanes and orange groves. A slower trip with space for everyone, from grandparents to kids.',
    highlights: [
      'Visit the Maya Devi Temple and the Ashoka Pillar with a local guide',
      'Cycle through the monastic zone to the World Peace Pagoda',
      'Watch the sun set over the hills from Palpa’s old bazaar',
      'Share a home-cooked Thakali dinner with a local family',
    ],
    included: ['3 nights hotels & homestay', 'Local guide', 'All breakfasts and one dinner', 'Private vehicle with driver'],
  },
  {
    id: 'chitwan-jungle',
    title: 'Chitwan Jungle Escape',
    location: 'Sauraha, Chitwan',
    category: 'Wild adventures',
    days: 3,
    price: 14500,
    rating: 4.8,
    reviews: 132,
    badge: 'Family favorite',
    group: 12,
    nextDeparture: 'Jan 22, 2027',
    departures: ['Jan 22, 2027', 'Feb 19, 2027', 'Mar 19, 2027'],
    months: [1, 2, 3, 4, 5, 10, 11, 12],
    image: '/images/chitwan-600.webp',
    imageLarge: '/images/chitwan-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'A greater one-horned rhinoceros walking through tall grass in Chitwan National Park',
    summary: 'Jeep safaris, dugout canoes and the thrill of spotting a one-horned rhino.',
    description:
      'Three easy days in the jungle with naturalists who read tracks like a book. Mornings are for safari, afternoons for the river and evenings for Tharu dance and dal-bhat.',
    highlights: [
      'Take a jeep safari with a licensed naturalist',
      'Glide down the Rapti River in a traditional dugout canoe',
      'Visit a community forest and a Tharu village',
      'Unwind by the river with dinner under the stars',
    ],
    included: ['2 nights jungle resort', 'Jeep safari & canoe ride', 'All meals', 'Sauraha transfers & park fees'],
  },
  {
    id: 'everest-base-camp',
    title: 'Everest Base Camp Trek',
    location: 'Solukhumbu, Koshi Province',
    category: 'Wild adventures',
    days: 12,
    price: 58000,
    rating: 4.9,
    reviews: 76,
    badge: 'Big mountain bucket list',
    group: 10,
    nextDeparture: 'Mar 14, 2027',
    departures: ['Mar 14, 2027', 'Apr 4, 2027', 'Oct 17, 2027'],
    months: [3, 4, 5, 10, 11],
    image: '/images/everest-600.webp',
    imageLarge: '/images/everest-800.webp',
    imageW: 800,
    imageH: 600,
    imageAlt: 'A trekker standing with arms wide on a rock at Everest Base Camp under deep blue sky',
    summary: 'Twelve days on the Khumbu trail, with steady pacing and Sherpa hospitality.',
    description:
      'A once-in-a-lifetime walk to the roof of the world, planned with rest days and a slow ascent. Our Sherpa team takes care of the details so you can enjoy every step.',
    highlights: [
      'Stand at Everest Base Camp beneath the Khumbu Icefall',
      'Watch sunrise from Kala Patthar over Everest',
      'Fly into Lukla and walk through Sherpa villages',
      'Rest and acclimatize with our experienced Sherpa team',
    ],
    included: ['Licensed Sherpa guide', 'Teahouse stays & all trek meals', 'Sagarmatha permits & flights', 'Porter support & crew insurance'],
  },
  {
    id: 'bandipur-nagarkot',
    title: 'Bandipur & Nagarkot Slow Days',
    location: 'Bandipur & Nagarkot, Bagmati',
    category: 'Slow escapes',
    days: 4,
    price: 16200,
    rating: 4.8,
    reviews: 58,
    badge: 'Local secret',
    group: 10,
    nextDeparture: 'Feb 5, 2027',
    departures: ['Feb 5, 2027', 'Mar 5, 2027', 'Oct 8, 2027'],
    months: [1, 2, 3, 4, 10, 11, 12],
    image: '/images/nagarkot-600.webp',
    imageLarge: '/images/nagarkot-800.webp',
    imageW: 800,
    imageH: 450,
    imageAlt: 'A hillside village with colourful houses and terraced fields in Nagarkot under a clear blue sky',
    summary: 'Car-free lanes, mountain views and long breakfasts with nowhere to rush.',
    description:
      'Two of the valley’s easiest getaways, joined by a scenic drive. Stay in a heritage Newar house in Bandipur, then wake up to a Himalayan panorama in Nagarkot.',
    highlights: [
      'Stroll Bandipur’s car-free bazaar and hilltop viewpoints',
      'Wake up to a Himalayan sunrise from your Nagarkot balcony',
      'Hike through pine forest to Changu Narayan temple',
      'Try a farm-to-table Newari lunch in a village home',
    ],
    included: ['3 nights heritage stays', 'Private vehicle from Kathmandu', 'Daily breakfast & one lunch', 'Local host'],
  },
  {
    id: 'ilam-tea-hills',
    title: 'Ilam Tea Hills Retreat',
    location: 'Ilam, Koshi Province',
    category: 'Slow escapes',
    days: 4,
    price: 17400,
    rating: 4.8,
    reviews: 64,
    badge: 'Green escape',
    group: 10,
    nextDeparture: 'Mar 26, 2027',
    departures: ['Mar 26, 2027', 'Apr 16, 2027', 'Oct 22, 2027'],
    months: [3, 4, 5, 10, 11],
    image: '/images/ilam-600.webp',
    imageLarge: '/images/ilam-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'Terraced tea gardens on rolling green hills in Ilam at sunset',
    summary: 'Tea terraces, misty mornings and fresh chiya straight from the garden.',
    description:
      'Nepal’s tea capital at an easy pace: pluck leaves with local farmers, learn to cup and grade tea, then watch the mist roll over the hills with a warm cup in hand.',
    highlights: [
      'Walk through Ilam’s tea estates with a local grower',
      'Join a tea-plucking and tasting session',
      'Visit Kanyam’s viewpoints and lakeside gardens',
      'Spend an evening with a Limbu family over a home-cooked dinner',
    ],
    included: ['3 nights tea-estate stay', 'Private vehicle from Birtamod', 'All breakfasts & one dinner', 'Tea garden experiences'],
  },
];

const CATEGORIES = ['Mountain escapes', 'Culture & heritage', 'Wild adventures', 'Slow escapes'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const collections = [
  {
    name: 'Mountain escapes',
    kicker: 'Collection · 2 trips',
    title: 'Himalayan sunrises.<br /><em>Zero guesswork.</em>',
    image: '/images/collection-mountain-600.webp',
    imageLarge: '/images/collection-mountain-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'Sunrise lighting up the peaks of the Annapurna range in Nepal',
    description:
      'For travellers who wake up early for the view. These trips stay in the middle hills of Nepal — a slow sunrise over Phewa Lake in Pokhara, or the classic Poon Hill trail above the rhododendron forest. Our Nepali guides set an easy pace, watch the weather and take care of permits, teahouses and transport for you.',
    bestTime: 'Mar–May & Oct–Nov',
    length: '4–5 days',
    highlights: [
      'Sunrise views of Annapurna and Machhapuchhre',
      'Trails gentle enough for first-time trekkers',
      'Licensed Nepali guides born in the hills',
      'Cosy teahouses and warm dal-bhat',
    ],
  },
  {
    name: 'Culture & heritage',
    kicker: 'Collection · 2 trips',
    title: 'Old streets.<br /><em>Living stories.</em>',
    image: '/images/collection-culture-600.webp',
    imageLarge: '/images/collection-culture-800.webp',
    imageW: 800,
    imageH: 533,
    imageAlt: 'Boudhanath Stupa with prayer flags in Kathmandu under a clear blue sky',
    description:
      'For travellers who love old walls, busy courtyards and stories told by the people who live them. Walk the royal squares of Kathmandu, Patan and Bhaktapur with a local historian, then head south to the quiet gardens of Lumbini and the hill lanes of Palpa. Expect temples, home-cooked food and plenty of time to look around.',
    bestTime: 'Oct–Mar',
    length: '3–4 days',
    highlights: [
      'Local historians and Newari hosts',
      'UNESCO temples and hidden courtyards',
      'Home-cooked Newari and Thakali meals',
      'Easy walking, good for all ages',
    ],
  },
  {
    name: 'Wild adventures',
    kicker: 'Collection · 2 trips',
    title: 'Wild trails.<br /><em>Real goosebumps.</em>',
    image: '/images/collection-wild-600.webp',
    imageLarge: '/images/collection-wild-800.webp',
    imageW: 800,
    imageH: 800,
    imageAlt: 'A greater one-horned rhinoceros grazing in tall grass in Chitwan National Park',
    description:
      'For travellers who want a story to bring home. Spot a one-horned rhino from a dugout canoe in Chitwan, or walk the Khumbu trail all the way to Everest Base Camp with a Sherpa team. Park fees, permits, safety and small-group care are always part of the plan.',
    bestTime: 'Mar–May & Oct–Dec',
    length: '3–12 days',
    highlights: [
      'Licensed naturalists and Sherpa guides',
      'National park fees and permits included',
      'Small groups with flexible daily plans',
      'River, jungle and high Himalaya',
    ],
  },
];
const SAVED_KEY = 'vaishali-holidays-saved-tours';

const state = {
  category: 'all',
  location: '',
  month: '',
  savedOnly: false,
  saved: loadSaved(),
  activeTour: null,
};

/* ---------- Helpers ---------- */
function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatPrice(value) {
  return `NPR ${value.toLocaleString('en-US')}`;
}

function loadSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    if (!Array.isArray(stored)) return new Set();
    return new Set(stored.filter((id) => tours.some((tour) => tour.id === id)));
  } catch {
    return new Set();
  }
}

function persistSaved() {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...state.saved]));
  } catch {
    /* Storage may be blocked; the demo still works in memory. */
  }
}

for (const tour of tours) {
  tour.searchText = [tour.title, tour.location, tour.category, tour.summary].join(' ').toLowerCase();
}

/* ---------- DOM ---------- */
const header = document.getElementById('site-header');
const nav = document.getElementById('primary-nav');
const navToggle = document.getElementById('nav-toggle');
const tourGrid = document.getElementById('tour-grid');
const tourPrevBtn = document.getElementById('tour-prev');
const tourNextBtn = document.getElementById('tour-next');
const filtersEl = document.getElementById('filters');
const resultsCount = document.getElementById('results-count');
const clearFiltersBtn = document.getElementById('clear-filters');
const emptyState = document.getElementById('empty-state');
const emptyResetBtn = document.getElementById('empty-reset');
const savedBtn = document.getElementById('saved-btn');
const savedCount = document.getElementById('saved-count');
const footerSaved = document.getElementById('footer-saved');
const searchForm = document.getElementById('search-form');
const searchDestination = document.getElementById('search-destination');
const searchStyle = document.getElementById('search-style');
const searchMonth = document.getElementById('search-month');
const newsletterForm = document.getElementById('newsletter-form');
const newsletterNote = document.getElementById('newsletter-note');
const toast = document.getElementById('toast');

const tourModal = document.getElementById('tour-modal');
const tourModalCard = document.getElementById('tour-modal-card');
const tourModalContent = document.getElementById('tour-modal-content');
const plannerModal = document.getElementById('planner-modal');
const plannerContent = document.getElementById('planner-content');

/* ---------- Toast ---------- */
let toastTimer;
function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.innerHTML = `<span class="toast__icon">${icon('check')}</span><span>${escapeHTML(message)}</span>`;
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

/* ---------- Saved trips ---------- */
function updateSavedUI() {
  if (savedCount) savedCount.textContent = String(state.saved.size);
  if (savedBtn) {
    savedBtn.setAttribute(
      'aria-label',
      state.saved.size === 0
        ? 'View saved tours'
        : `View saved tours (${state.saved.size} saved)`
    );
  }
}

function toggleSaved(id) {
  const tour = tours.find((item) => item.id === id);
  if (!tour) return;

  if (state.saved.has(id)) {
    state.saved.delete(id);
    showToast(`Removed “${tour.title}” from saved trips.`);
  } else {
    state.saved.add(id);
    showToast(`Saved “${tour.title}”. Find it under “Saved”.`);
  }

  persistSaved();
  updateSavedUI();
  renderTours();
}

/* ---------- Filters + rendering ---------- */
function hasActiveFilters() {
  return state.savedOnly || state.location !== '' || state.month !== '' || state.category !== 'all';
}

function syncSearchInputs() {
  if (searchDestination) searchDestination.value = state.location;
  if (searchStyle) searchStyle.value = state.savedOnly ? 'all' : state.category;
  if (searchMonth) searchMonth.value = state.month;
}

function getFilteredTours() {
  const query = state.location.trim().toLowerCase();
  const month = state.month ? Number(state.month) : null;

  return tours.filter((tour) => {
    if (state.savedOnly && !state.saved.has(tour.id)) return false;
    if (!state.savedOnly && state.category !== 'all' && tour.category !== state.category) return false;
    if (query && !tour.searchText.includes(query)) return false;
    if (month && !tour.months.includes(month)) return false;
    return true;
  });
}

function renderFilters() {
  const counts = {};
  for (const category of CATEGORIES) {
    counts[category] = tours.filter((tour) => tour.category === category).length;
  }

  const items = [{ key: 'all', label: 'All tours', count: tours.length }];
  for (const category of CATEGORIES) {
    items.push({ key: category, label: category, count: counts[category] });
  }
  if (state.saved.size > 0 || state.savedOnly) {
    items.push({ key: 'saved', label: 'Saved', count: state.saved.size, withHeart: true });
  }

  filtersEl.innerHTML = items
    .map((item) => {
      const active = item.key === 'saved' ? state.savedOnly : !state.savedOnly && state.category === item.key;
      return `
        <button class="filter-pill${active ? ' is-active' : ''}" type="button" data-filter="${escapeHTML(item.key)}" aria-pressed="${active}">
          ${item.withHeart ? icon('heart') : ''}
          ${escapeHTML(item.label)}
          <span class="filter-pill__count">${item.count}</span>
        </button>
      `;
    })
    .join('');
}

function responsiveImage(item, sizes, loading = '') {
  return `<img src="${item.image}" srcset="${item.image} 600w, ${item.imageLarge} 800w" sizes="${sizes}" width="${item.imageW}" height="${item.imageH}" alt="${escapeHTML(item.imageAlt)}"${loading ? ` loading="${loading}"` : ''} decoding="async" />`;
}

function tourCardTemplate(tour, index) {
  const isSaved = state.saved.has(tour.id);

  return `
    <article class="tour-card" style="--card-index: ${index}">
      <div class="tour-card__media">
        ${responsiveImage(tour, '(max-width: 680px) 92vw, (max-width: 1080px) 46vw, 430px', 'lazy')}
        <button
          class="heart${isSaved ? ' is-saved' : ''}"
          type="button"
          data-save="${tour.id}"
          aria-pressed="${isSaved}"
          aria-label="${isSaved ? 'Remove' : 'Save'} ${escapeHTML(tour.title)} ${isSaved ? 'from' : 'to'} saved tours"
        >
          ${icon('heart')}
        </button>
      </div>
      <div class="tour-card__body">
        <p class="tour-card__kicker">${escapeHTML(tour.badge)}</p>
        <div class="tour-card__meta">
          <span class="tour-card__location">${icon('pin')}${escapeHTML(tour.location)}</span>
          <span class="tour-card__dot" aria-hidden="true"></span>
          <span>${tour.days} days</span>
        </div>
        <h3>
          <button class="tour-title-btn" type="button" data-open-tour="${tour.id}">${escapeHTML(tour.title)}</button>
        </h3>
        <p class="tour-card__summary">${escapeHTML(tour.summary)}</p>
        <div class="tour-card__footer">
          <span class="tour-card__rating" aria-label="Rated ${tour.rating} out of 5 from ${tour.reviews} reviews">
            ${icon('star')}
            ${tour.rating.toFixed(1)}
            <span>(${tour.reviews})</span>
          </span>
          <span class="tour-card__price">
            <span>From</span>
            <strong>${formatPrice(tour.price)}</strong><small>/ person</small>
          </span>
        </div>
      </div>
    </article>
  `;
}

function renderTours() {
  const filtered = getFilteredTours();
  const active = hasActiveFilters();

  renderFilters();
  tourGrid.innerHTML = filtered.map((tour, index) => tourCardTemplate(tour, index)).join('');
  tourGrid.hidden = filtered.length === 0;
  emptyState.hidden = filtered.length > 0;
  window.requestAnimationFrame(updateTourNav);
  clearFiltersBtn.hidden = !active;

  if (filtered.length === 0) {
    resultsCount.textContent = state.savedOnly && state.saved.size === 0
      ? 'No saved trips yet'
      : 'No journeys match these filters';
    return;
  }

  if (!active) {
    resultsCount.textContent = `Showing all ${tours.length} journeys`;
    return;
  }

  const details = [];
  if (state.location.trim()) details.push(`“${state.location.trim()}”`);
  if (state.month) details.push(MONTH_NAMES[Number(state.month) - 1]);
  if (state.savedOnly) details.push('saved trips');
  if (!state.savedOnly && state.category !== 'all') details.push(state.category);

  resultsCount.textContent = `Showing ${filtered.length} of ${tours.length} journeys · ${details.join(' · ')}`;
}

function resetFilters() {
  state.category = 'all';
  state.location = '';
  state.month = '';
  state.savedOnly = false;
  syncSearchInputs();
  renderTours();
}

function scrollToTours() {
  document.getElementById('tours').scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

function applyCategory(category) {
  state.category = category;
  state.savedOnly = false;
  state.location = '';
  state.month = '';
  syncSearchInputs();
  renderTours();
  scrollToTours();
}

function showSavedTours() {
  if (state.saved.size === 0) {
    showToast('No saved trips yet. Tap a heart on any tour to save it.');
    return;
  }
  state.savedOnly = true;
  state.category = 'all';
  state.location = '';
  state.month = '';
  syncSearchInputs();
  renderTours();
  scrollToTours();
}

/* ---------- Tour modal ---------- */
function tourDetailTemplate(tour) {
  return `
    <div class="tour-detail">
      <div class="tour-detail__media">
        ${responsiveImage(tour, '(max-width: 680px) 92vw, 440px')}
        <span class="tour-detail__caption">${icon('pin')}${escapeHTML(tour.location)}</span>
      </div>
      <div class="tour-detail__body">
        <p class="tour-card__kicker">${escapeHTML(tour.badge)}</p>
        <p class="eyebrow">${escapeHTML(tour.category)}</p>
        <h2 id="tour-modal-title">${escapeHTML(tour.title)}</h2>
        <p class="tour-detail__lead">${escapeHTML(tour.description)}</p>

        <div class="tour-detail__facts">
          <div><span>Duration</span><strong>${tour.days} days</strong></div>
          <div><span>Group size</span><strong>Max ${tour.group} guests</strong></div>
          <div><span>Next departure</span><strong>${escapeHTML(tour.nextDeparture)}</strong></div>
        </div>

        <h3 class="tour-detail__section-title">Why you’ll love it</h3>
        <ul class="check-list">
          ${tour.highlights.map((item) => `<li>${icon('check')}<span>${escapeHTML(item)}</span></li>`).join('')}
        </ul>

        <h3 class="tour-detail__section-title">What’s included</h3>
        <ul class="tour-chips">
          ${tour.included.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
        </ul>

        <div class="tour-detail__footer">
          <div class="tour-detail__price">
            <span>From</span>
            <strong>${formatPrice(tour.price)}</strong><small>/ person</small>
          </div>
          <button class="btn btn--accent" type="button" data-book>
            Reserve your spot
            ${icon('arrow')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function bookingTemplate(tour) {
  return `
    <div class="booking-view">
      <button class="text-back" type="button" data-back>${icon('arrow')}Back to trip details</button>
      <p class="eyebrow eyebrow--num" data-num="01">Almost packed</p>
      <h2 id="tour-modal-title">Reserve your <em>spot.</em></h2>
      <p class="booking-view__lead">
        <strong>${escapeHTML(tour.title)}</strong> · ${tour.days} days · from ${formatPrice(tour.price)} per person
      </p>

      <form class="form-grid" id="booking-form">
        <label class="form-field">
          <span>Full name</span>
          <input type="text" name="name" placeholder="Sita Sharma" autocomplete="name" required />
        </label>
        <label class="form-field">
          <span>Email address</span>
          <input type="email" name="email" placeholder="sita@example.com" autocomplete="email" required />
        </label>
        <label class="form-field">
          <span>Phone / WhatsApp</span>
          <input type="tel" name="phone" placeholder="+977 98XXXXXXXX" autocomplete="tel" required />
        </label>
        <div class="form-row">
          <label class="form-field">
            <span>Departure</span>
            <select name="departure" required>
              ${tour.departures.map((date) => `<option value="${escapeHTML(date)}">${escapeHTML(date)}</option>`).join('')}
            </select>
          </label>
          <label class="form-field">
            <span>Travelers</span>
            <select name="travelers" required>
              ${[1, 2, 3, 4, 5, 6].map((count) => `<option value="${count}"${count === 2 ? ' selected' : ''}>${count} ${count === 1 ? 'traveler' : 'travelers'}</option>`).join('')}
            </select>
          </label>
        </div>
        <p class="form-total" aria-live="polite">
          <span>Trip estimate · <span data-travelers-label>2 travelers</span></span>
          <strong data-total>${formatPrice(tour.price * 2)}</strong>
        </p>
        <p class="form-note"><strong>Demo only.</strong> No payment is taken. Your booking is saved and WhatsApp opens with your details.</p>
        <button class="btn btn--accent btn--wide" type="submit">
          Request reservation
          ${icon('arrow')}
        </button>
      </form>
    </div>
  `;
}

const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDepartureDate(text) {
  const match = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/.exec(String(text || '').trim());
  if (!match) return null;
  const month = MONTHS_SHORT.findIndex((name) => name.toLowerCase() === match[1].toLowerCase());
  if (month < 0) return null;
  const date = new Date(Date.UTC(Number(match[3]), month, Number(match[2])));
  return Number.isNaN(date.getTime()) ? null : date;
}

function prepareTour(tour) {
  tour.months = Array.isArray(tour.months) ? tour.months : [];
  tour.departures = Array.isArray(tour.departures) ? tour.departures : [];
  tour.seats = Array.isArray(tour.seats) ? tour.seats : [];
  tour.highlights = Array.isArray(tour.highlights) ? tour.highlights : [];
  tour.included = Array.isArray(tour.included) ? tour.included : [];
  tour.nextDeparture = tour.nextDeparture || tour.departures[0] || '';
  tour.searchText = [tour.title, tour.location, tour.category, tour.summary].join(' ').toLowerCase();
  return tour;
}

function bookingMessage(tour, data) {
  const travelers = Math.max(1, Number(data.travelers) || 1);
  const total = tour.price * travelers;
  const money = (value) => Math.round(value).toLocaleString('en-IN');
  const date = parseDepartureDate(data.departure);
  const departureLine = date
    ? `${WEEKDAYS_SHORT[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()} (${tour.days} days)`
    : `${data.departure} (${tour.days} days)`;
  const today = new Date();
  const bookedLine = `${WEEKDAYS_LONG[today.getDay()]} ${today.getDate()} ${MONTHS_SHORT[today.getMonth()]} ${today.getFullYear()}`;
  const contact = (data.phone || '').trim() || (data.email || '').trim();

  return [
    'Vaishali Holidays — Tour Booking',
    `Booked: ${bookedLine}`,
    `Trip: ${tour.title}`,
    `Destination: ${tour.location}`,
    `Departure: ${departureLine}`,
    `Name: ${(data.name || '').trim()}`,
    `Contact: ${contact}`,
    `Travellers: ${travelers}`,
    `Price: ${money(tour.price)} per person × ${travelers} = ${money(total)}`,
    `Total: ${money(total)}`,
    'Advance: 0',
    `Balance: ${money(total)}`,
  ].join('\n');
}

function bookingWhatsAppUrl(message) {
  return `https://wa.me/9779841161837?text=${encodeURIComponent(message)}`;
}

function bookingSuccessTemplate(tour, data) {
  const firstName = (data.name || 'traveler').trim().split(/\s+/)[0] || 'traveler';
  const message = bookingMessage(tour, data);

  return `
    <div class="booking-success">
      <span class="success-icon">${icon('check')}</span>
      <p class="eyebrow eyebrow--num" data-num="02">Booking request ready</p>
      <h2 id="tour-modal-title">You’re on the list, ${escapeHTML(firstName)}!</h2>
      <p>
        We’ve saved your request for <strong>${escapeHTML(tour.title)}</strong>. WhatsApp opens with this message so we can confirm your booking. No payment is taken here.
      </p>
      <pre class="booking-message" aria-label="WhatsApp booking message">${escapeHTML(message)}</pre>
      <div class="booking-success__actions">
        <a class="btn btn--accent" href="${bookingWhatsAppUrl(message)}" target="_blank" rel="noopener">
          Open WhatsApp
          ${icon('arrow')}
        </a>
        <button class="btn btn--quiet" type="button" data-close-modal>
          Back to exploring
        </button>
      </div>
    </div>
  `;
}

function openTour(id) {
  const tour = tours.find((item) => item.id === id);
  if (!tour) return;

  state.activeTour = id;
  tourModalCard.classList.remove('modal__card--compact');
  tourModalContent.innerHTML = tourDetailTemplate(tour);
  if (!tourModal.open) tourModal.showModal();
  tourModalCard.scrollTop = 0;
}

/* ---------- Collection modal ---------- */
function collectionTemplate(collection) {
  const trips = tours.filter((tour) => tour.category === collection.name);
  const prices = trips.map((tour) => tour.price);
  const fromPrice = prices.length ? Math.min(...prices) : 0;

  return `
    <div class="tour-detail collection-detail">
      <div class="tour-detail__media">
        ${responsiveImage(collection, '(max-width: 680px) 92vw, 440px')}
        <span class="tour-detail__caption">${icon('compass')}${escapeHTML(collection.name)}</span>
      </div>
      <div class="tour-detail__body">
        <p class="tour-card__kicker">${escapeHTML(collection.kicker)}</p>
        <p class="eyebrow">Choose your pace</p>
        <h2 id="tour-modal-title">${collection.title}</h2>
        <p class="tour-detail__lead">${escapeHTML(collection.description)}</p>

        <div class="tour-detail__facts">
          <div><span>Best time</span><strong>${escapeHTML(collection.bestTime)}</strong></div>
          <div><span>Trip length</span><strong>${escapeHTML(collection.length)}</strong></div>
          <div><span>Trips</span><strong>${trips.length} curated</strong></div>
        </div>

        <h3 class="tour-detail__section-title">What makes it special</h3>
        <ul class="check-list">
          ${collection.highlights.map((item) => `<li>${icon('check')}<span>${escapeHTML(item)}</span></li>`).join('')}
        </ul>

        <h3 class="tour-detail__section-title">Trips in this collection</h3>
        <ul class="collection-trips">
          ${trips
            .map(
              (tour) => `
            <li>
              <button class="collection-trip" type="button" data-open-tour="${tour.id}">
                <span>
                  <strong>${escapeHTML(tour.title)}</strong>
                  <span class="collection-trip__meta">${tour.days} days · ${escapeHTML(tour.location)} · from ${formatPrice(tour.price)}</span>
                </span>
                ${icon('arrow')}
              </button>
            </li>`
            )
            .join('')}
        </ul>

        <div class="tour-detail__footer">
          <div class="tour-detail__price">
            <span>From</span>
            <strong>${formatPrice(fromPrice)}</strong><small>/ person</small>
          </div>
          <button class="btn btn--accent" type="button" data-see-collection="${escapeHTML(collection.name)}">
            See these trips
            ${icon('arrow')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function openCollection(name) {
  const collection = collections.find((item) => item.name === name);
  if (!collection) {
    applyCategory(name);
    return;
  }

  state.activeTour = null;
  tourModalCard.classList.remove('modal__card--compact');
  tourModalContent.innerHTML = collectionTemplate(collection);
  if (!tourModal.open) tourModal.showModal();
  tourModalCard.scrollTop = 0;
}

function showBookingView(tour) {
  tourModalCard.classList.add('modal__card--compact');
  tourModalContent.innerHTML = bookingTemplate(tour);
  tourModalCard.scrollTop = 0;
  tourModalContent.querySelector('input')?.focus();
}

function showBookingSuccess(tour, data) {
  tourModalCard.classList.add('modal__card--compact');
  tourModalContent.innerHTML = bookingSuccessTemplate(tour, data);
  tourModalCard.scrollTop = 0;
  tourModalContent.querySelector('[data-close-modal]')?.focus();
}

function openPlanner() {
  plannerContent.innerHTML = plannerFormTemplate();
  plannerModal.showModal();
  const card = plannerModal.querySelector('.modal__card');
  if (card) card.scrollTop = 0;
  plannerContent.querySelector('input')?.focus();
}

/* ---------- Planner modal ---------- */
function plannerFormTemplate() {
  const monthOptions = MONTH_NAMES.map(
    (month, index) => `<option value="${month}"${index === 4 ? ' selected' : ''}>${month} 2027</option>`
  ).join('');
  const destinationOptions = tours
    .map((tour) => `<option value="${escapeHTML(tour.location)}">${escapeHTML(tour.location)}</option>`)
    .join('');

  return `
    <div class="planner-view">
      <p class="eyebrow eyebrow--num" data-num="01">Tailor-made Nepal trips</p>
      <h2 id="planner-title">Let’s plan your <em>next story.</em></h2>
      <p class="planner-view__lead">
        Tell us how you like to travel. A real Vaishali Holidays planner would reply within one working day with ideas for your trip inside Nepal.
      </p>

      <form class="form-grid" id="planner-form">
        <label class="form-field">
          <span>Your name</span>
          <input type="text" name="name" placeholder="Sita Sharma" autocomplete="name" required />
        </label>
        <label class="form-field">
          <span>Email address</span>
          <input type="email" name="email" placeholder="sita@example.com" autocomplete="email" required />
        </label>
        <label class="form-field">
          <span>Where would you like to go?</span>
          <select name="destination" required>
            <option value="" disabled selected>Pick a place, or let us surprise you</option>
            <option value="somewhere new in Nepal">Surprise me — somewhere new in Nepal</option>
            ${destinationOptions}
          </select>
        </label>
        <div class="form-row">
          <label class="form-field">
            <span>Roughly when?</span>
            <select name="month" required>${monthOptions}</select>
          </label>
          <label class="form-field">
            <span>Who’s coming?</span>
            <select name="travelers" required>
              <option value="1 traveler">Just me</option>
              <option value="2 travelers" selected>Two of us</option>
              <option value="3–4 travelers">3–4 travelers</option>
              <option value="5+ travelers">5 or more</option>
            </select>
          </label>
        </div>
        <p class="form-note"><strong>Demo only.</strong> This form does not send data anywhere. It is here to show the planning flow.</p>
        <button class="btn btn--accent btn--wide" type="submit">
          Send my trip idea
          ${icon('arrow')}
        </button>
      </form>
    </div>
  `;
}

function plannerSuccessTemplate(data) {
  const firstName = (data.name || 'traveler').trim().split(/\s+/)[0] || 'traveler';

  return `
    <div class="planner-success">
      <span class="success-icon">${icon('check')}</span>
      <p class="eyebrow eyebrow--num" data-num="02">Idea noted</p>
      <h2 id="planner-title">Lovely choice, ${escapeHTML(firstName)}.</h2>
      <p>
        A trip to <strong>${escapeHTML(data.destination)}</strong> in <strong>${escapeHTML(data.month)} 2027</strong> for <strong>${escapeHTML(data.travelers)}</strong> sounds like a very good plan.
        This is a demo, so nothing was sent — in a live site, your Nepal planner would reply within one working day.
      </p>
      <button class="btn btn--accent" type="button" id="planner-again">
        Plan another trip
        ${icon('arrow')}
      </button>
    </div>
  `;
}

/* ---------- Event wiring ---------- */
navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

function closeMenu() {
  nav.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open menu');
}

nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
});

document.addEventListener('click', (event) => {
  if (!nav.classList.contains('is-open')) return;
  if (nav.contains(event.target) || navToggle.contains(event.target)) return;
  closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 960) closeMenu();
});

function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 48);
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
  header.style.setProperty('--scroll-progress', progress.toFixed(4));
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();

/* Active nav link (scroll spy) */
const navSectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
function setActiveNav(id) {
  for (const link of navSectionLinks) {
    link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
  }
}
if ('IntersectionObserver' in window) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      }
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  ['escapes', 'tours', 'why-us', 'stories'].forEach((id) => {
    const section = document.getElementById(id);
    if (section) spyObserver.observe(section);
  });
  window.addEventListener('scroll', () => {
    if (window.scrollY < 220) setActiveNav('');
  }, { passive: true });
}

/* Tour grid */
function updateTourNav() {
  if (!tourPrevBtn || !tourNextBtn) return;
  const scrollable = !tourGrid.hidden && tourGrid.scrollWidth > tourGrid.clientWidth + 1;
  tourPrevBtn.hidden = !scrollable;
  tourNextBtn.hidden = !scrollable;
  if (!scrollable) return;
  const maxScroll = tourGrid.scrollWidth - tourGrid.clientWidth;
  tourPrevBtn.disabled = tourGrid.scrollLeft <= 1;
  tourNextBtn.disabled = tourGrid.scrollLeft >= maxScroll - 1;
}

function scrollTours(direction) {
  const card = tourGrid.querySelector('.tour-card');
  const gap = parseFloat(getComputedStyle(tourGrid).columnGap) || 0;
  const step = (card ? card.getBoundingClientRect().width : tourGrid.clientWidth * 0.8) + gap;
  tourGrid.scrollBy({
    left: direction * step,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

if (tourPrevBtn) tourPrevBtn.addEventListener('click', () => scrollTours(-1));
if (tourNextBtn) tourNextBtn.addEventListener('click', () => scrollTours(1));
tourGrid.addEventListener('scroll', updateTourNav, { passive: true });
window.addEventListener('resize', updateTourNav);

tourGrid.addEventListener('click', (event) => {
  const saveBtn = event.target.closest('[data-save]');
  if (saveBtn) {
    toggleSaved(saveBtn.dataset.save);
    return;
  }

  const openBtn = event.target.closest('[data-open-tour]');
  if (openBtn) openTour(openBtn.dataset.openTour);
});

/* Filter pills */
filtersEl.addEventListener('click', (event) => {
  const pill = event.target.closest('[data-filter]');
  if (!pill) return;

  const key = pill.dataset.filter;
  if (key === 'saved') {
    state.savedOnly = true;
    state.category = 'all';
  } else {
    state.savedOnly = false;
    state.category = key;
  }
  syncSearchInputs();
  renderTours();
});

clearFiltersBtn.addEventListener('click', resetFilters);
emptyResetBtn.addEventListener('click', resetFilters);

/* Saved buttons */
if (savedBtn) savedBtn.addEventListener('click', showSavedTours);
if (footerSaved) footerSaved.addEventListener('click', showSavedTours);

/* Collection buttons */
document.querySelectorAll('[data-collection]').forEach((button) => {
  button.addEventListener('click', () => {
    openCollection(button.dataset.collection);
  });
});

/* Search */
if (searchForm) {
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (searchDestination) state.location = searchDestination.value.trim();
    if (searchStyle) state.category = searchStyle.value;
    if (searchMonth) state.month = searchMonth.value;
    state.savedOnly = false;
    renderTours();
    scrollToTours();
  });
}

/* Tour modal */
tourModalCard.addEventListener('click', (event) => {
  if (event.target.closest('[data-close-modal]')) {
    tourModal.close();
    return;
  }

  const tripBtn = event.target.closest('[data-open-tour]');
  if (tripBtn) {
    openTour(tripBtn.dataset.openTour);
    return;
  }

  const seeBtn = event.target.closest('[data-see-collection]');
  if (seeBtn) {
    const category = seeBtn.dataset.seeCollection;
    tourModal.close();
    applyCategory(category);
    return;
  }

  const tour = tours.find((item) => item.id === state.activeTour);
  if (!tour) return;

  if (event.target.closest('[data-book]')) {
    showBookingView(tour);
    return;
  }

  if (event.target.closest('[data-back]')) {
    tourModalCard.classList.remove('modal__card--compact');
    tourModalContent.innerHTML = tourDetailTemplate(tour);
    tourModalCard.scrollTop = 0;
  }
});

tourModalContent.addEventListener('change', (event) => {
  if (event.target.name !== 'travelers') return;
  const tour = tours.find((item) => item.id === state.activeTour);
  if (!tour) return;
  const travelers = Number(event.target.value) || 1;
  const totalEl = tourModalContent.querySelector('[data-total]');
  const labelEl = tourModalContent.querySelector('[data-travelers-label]');
  if (totalEl) totalEl.textContent = formatPrice(tour.price * travelers);
  if (labelEl) labelEl.textContent = `${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}`;
});

tourModalContent.addEventListener('submit', (event) => {
  if (event.target.id !== 'booking-form') return;
  event.preventDefault();

  const tour = tours.find((item) => item.id === state.activeTour);
  if (!tour) return;

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
  }

  const data = Object.fromEntries(new FormData(event.target).entries());
  const travelers = Math.max(1, Number(data.travelers) || 1);

  window.open(bookingWhatsAppUrl(bookingMessage(tour, data)), '_blank', 'noopener');

  resolveApiBase()
    .then((base) =>
      fetch(`${base}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest: (data.name || '').trim(),
          tourId: tour.id,
          departure: data.departure,
          guests: travelers,
          total: tour.price * travelers,
        }),
      })
    )
    .catch(() => {});

  window.setTimeout(() => showBookingSuccess(tour, data), 650);
});

tourModal.addEventListener('click', (event) => {
  if (event.target === tourModal) tourModal.close();
});

tourModal.addEventListener('close', () => {
  state.activeTour = null;
  tourModalCard.classList.remove('modal__card--compact');
  tourModalContent.innerHTML = '';
});

/* Planner modal */
document.querySelectorAll('[data-open-planner]').forEach((button) => {
  button.addEventListener('click', () => {
    closeMenu();
    openPlanner();
  });
});

plannerModal.addEventListener('click', (event) => {
  if (event.target === plannerModal) {
    plannerModal.close();
    return;
  }

  if (event.target.closest('[data-close-planner]')) {
    plannerModal.close();
    return;
  }

  if (event.target.closest('#planner-again')) {
    plannerContent.innerHTML = plannerFormTemplate();
    const card = plannerModal.querySelector('.modal__card');
    if (card) card.scrollTop = 0;
    plannerContent.querySelector('input')?.focus();
  }
});

plannerContent.addEventListener('submit', (event) => {
  if (event.target.id !== 'planner-form') return;
  event.preventDefault();

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
  }

  const data = Object.fromEntries(new FormData(event.target).entries());
  window.setTimeout(() => {
    plannerContent.innerHTML = plannerSuccessTemplate(data);
    const card = plannerModal.querySelector('.modal__card');
    if (card) card.scrollTop = 0;
    plannerContent.querySelector('#planner-again')?.focus();
  }, 650);
});

plannerModal.addEventListener('close', () => {
  plannerContent.innerHTML = '';
});

/* Newsletter */
newsletterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = new FormData(event.target).get('email');
  newsletterNote.textContent = `You’re on the list, ${email}! (Demo only — no email was sent.)`;
  newsletterForm.reset();
});

/* Scroll reveal */
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

/* Stat counters */
function initStatCounters() {
  const counters = [...document.querySelectorAll('.stat strong')];
  if (!counters.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const parseValue = (text) => {
    const match = text.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    return { value: Number(match[1]), suffix: match[2], decimals: (match[1].split('.')[1] || '').length };
  };

  const animate = (el, info) => {
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${(info.value * eased).toFixed(info.decimals)}${info.suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = `${info.value.toFixed(info.decimals)}${info.suffix}`;
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const info = parseValue(entry.target.dataset.countTarget || entry.target.textContent);
        observer.unobserve(entry.target);
        if (info) animate(entry.target, info);
      }
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => {
    const info = parseValue(el.textContent);
    if (!info) return;
    el.dataset.countTarget = el.textContent.trim();
    el.textContent = `${(0).toFixed(info.decimals)}${info.suffix}`;
    observer.observe(el);
  });
}

async function loadToursFromAPI() {
  try {
    const base = await resolveApiBase();
    const response = await fetch(`${base}/api/tours`);
    if (!response.ok) return;
    const list = await response.json();
    tours = list.filter((tour) => tour.published !== false).map(prepareTour);
    state.saved = new Set([...state.saved].filter((id) => tours.some((tour) => tour.id === id)));
    persistSaved();
    updateSavedUI();
    renderTours();
  } catch {
    // Keep the built-in tours when the API is not reachable.
  }
}

/* Init */
initStatCounters();
updateSavedUI();
renderTours();
updateTourNav();
loadToursFromAPI();
