import { Calendar, Clock, CreditCard, Plus, Search, TrendingUp } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { STATUS_META, activeBookingsForTour, formatNPR } from "../data";
import { cn } from "../lib/utils";

const WEEKLY = [
  { label: "W1", value: 23, height: 84 },
  { label: "W2", value: 26, height: 94 },
  { label: "W3", value: 21, height: 76 },
  { label: "W4", value: 28, height: 100 },
  { label: "W5", value: 25, height: 90 },
  { label: "W6", value: 31, height: 112 },
  { label: "W7", value: 33, height: 120 },
  { label: "W8", value: 39, height: 140 },
];

function StatCard({ label, value, note, tone = "muted", icon: Icon }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <span className="text-[28px] font-bold leading-tight tracking-tight">{value}</span>
      <span className={cn("text-[13px] font-medium", tone === "warn" ? "text-warn" : "text-muted-foreground")}>{note}</span>
    </Card>
  );
}

export function Overview({ tours, bookings, connected, onInfo }) {
  const tourTitle = Object.fromEntries(tours.map((tour) => [tour.id, tour.title]));
  const counted = bookings.filter((booking) => booking.status !== "cancelled");
  const revenue = counted.reduce((sum, booking) => sum + booking.total, 0);
  const avgValue = counted.length ? revenue / counted.length : 0;
  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;

  const topTrips = tours
    .map((tour) => ({ tour, count: activeBookingsForTour(bookings, tour.id).length }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count || b.tour.price - a.tour.price)
    .slice(0, 5);
  const maxCount = topTrips[0]?.count || 1;

  const recentBookings = bookings.slice(0, 5);

  return (
    <>
      <PageHeader title="Overview" subtitle="Monday, 21 December · Good morning, Aarav">
        <div className="relative hidden w-[230px] md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search bookings, tours…"
            className="pl-9"
            aria-label="Search bookings and tours"
            onKeyDown={(event) => {
              if (event.key === "Enter") onInfo("Search is not connected in this demo.");
            }}
          />
        </div>
        <Button variant="secondary" onClick={() => onInfo("Date range filter is not part of this demo.")}>
          <Calendar />
          Last 30 days
        </Button>
        <Button asChild>
          <a href="#/tours/new">
            <Plus />
            New tour
          </a>
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        {/* Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Summary">
          <StatCard
            label="Bookings"
            value={bookings.length}
            note="Confirmed, pending and cancelled"
            icon={Calendar}
          />
          <StatCard
            label="Revenue"
            value={formatNPR(revenue)}
            note="Confirmed and pending bookings"
            icon={CreditCard}
          />
          <StatCard
            label="Avg trip value"
            value={formatNPR(avgValue)}
            note="Per active booking"
            icon={TrendingUp}
          />
          <StatCard
            label="Pending bookings"
            value={pendingCount}
            note={pendingCount ? `${pendingCount} need a reply today` : "All caught up"}
            tone={pendingCount ? "warn" : "muted"}
            icon={Clock}
          />
        </section>

        {/* Chart + top trips */}
        <section className="flex flex-col gap-4 xl:flex-row xl:items-stretch">
          <Card className="flex min-w-0 flex-1 flex-col gap-4 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <CardTitle>Bookings per week</CardTitle>
                <CardDescription>Last 8 weeks · sample data</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-primary" />
                <span className="text-[13px] text-muted-foreground">Bookings</span>
              </div>
            </div>
            <div className="flex h-[196px] items-end gap-2" role="img" aria-label="Bookings per week for the last 8 weeks, sample data">
              {WEEKLY.map((week, index) => (
                <div key={week.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-xs text-muted-foreground">{week.value}</span>
                  <span
                    className={cn("w-7 rounded-t-[4px]", index >= 6 ? "bg-primary" : "bg-chart-bar")}
                    style={{ height: `${week.height}px` }}
                  />
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {week.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex w-full flex-col gap-4 p-5 xl:w-[360px] xl:shrink-0">
            <div className="flex flex-col gap-0.5">
              <CardTitle>Top trips</CardTitle>
              <CardDescription>By sample bookings</CardDescription>
            </div>
            {topTrips.length ? (
              <ul className="flex flex-col gap-4">
                {topTrips.map(({ tour, count }) => (
                  <li key={tour.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <a href={`#/tours/${tour.id}`} className="truncate text-sm font-semibold hover:underline">
                        {tour.title}
                      </a>
                      <span className="text-sm font-semibold">{count}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No bookings yet in the sample data.</p>
            )}
          </Card>
        </section>

        {/* Tours table */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <CardTitle>Tours</CardTitle>
              <CardDescription>
                {tours.length} tours · {new Set(tours.map((tour) => tour.category)).size} categories ·{" "}
                {tours.filter((tour) => tour.published).length} published
              </CardDescription>
            </div>
            <Button variant="secondary" size="sm" asChild>
              <a href={`#/tours/${tours[0]?.id ?? "pokhara-lakeside"}`}>
                View all tours
                <span className="sr-only"> (opens the first tour)</span>
              </a>
            </Button>
          </div>
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="border-y border-border bg-background hover:bg-background">
                <TableHead className="px-5 py-2.5">Tour</TableHead>
                <TableHead className="w-[170px] px-5 py-2.5">Category</TableHead>
                <TableHead className="w-[64px] px-5 py-2.5">Days</TableHead>
                <TableHead className="w-[120px] px-5 py-2.5">Price</TableHead>
                <TableHead className="w-[84px] px-5 py-2.5">Bookings</TableHead>
                <TableHead className="w-[110px] px-5 py-2.5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tours.map((tour) => (
                <TableRow key={tour.id} className="hover:bg-background/60">
                  <TableCell className="px-5">
                    <a href={`#/tours/${tour.id}`} className="group flex flex-col gap-0.5">
                      <span className="text-sm font-semibold group-hover:underline">{tour.title}</span>
                      <span className="text-xs text-muted-foreground">{tour.location}</span>
                    </a>
                  </TableCell>
                  <TableCell className="px-5 text-sm whitespace-nowrap text-muted-foreground">{tour.category}</TableCell>
                  <TableCell className="px-5 text-sm whitespace-nowrap">{tour.days} days</TableCell>
                  <TableCell className="px-5 font-mono text-sm whitespace-nowrap">{formatNPR(tour.price)}</TableCell>
                  <TableCell className="px-5 text-sm font-semibold whitespace-nowrap">{activeBookingsForTour(bookings, tour.id).length}</TableCell>
                  <TableCell className="px-5">
                    <Badge variant={tour.published ? "success" : "neutral"}>{tour.published ? "Published" : "Draft"}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Recent bookings */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <CardTitle>Recent bookings</CardTitle>
              <CardDescription>Latest {recentBookings.length} · sample data</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <a href="#/bookings">
                All bookings
                <span className="sr-only"> (opens the Bookings page)</span>
              </a>
            </Button>
          </div>
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow className="border-y border-border bg-background hover:bg-background">
                <TableHead className="w-[180px] px-5 py-2.5">Guest</TableHead>
                <TableHead className="px-5 py-2.5">Tour</TableHead>
                <TableHead className="w-[150px] px-5 py-2.5">Departure</TableHead>
                <TableHead className="w-[70px] px-5 py-2.5">Guests</TableHead>
                <TableHead className="w-[140px] px-5 py-2.5">Total</TableHead>
                <TableHead className="w-[110px] px-5 py-2.5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentBookings.map((booking) => {
                const meta = STATUS_META[booking.status];
                return (
                  <TableRow key={booking.id} className="hover:bg-background/60">
                    <TableCell className="px-5 text-sm font-semibold">{booking.guest}</TableCell>
                    <TableCell className="px-5 text-sm text-muted-foreground">
                      {tourTitle[booking.tourId] ?? booking.tourId}
                    </TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap">{booking.departure}</TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap">{booking.guests}</TableCell>
                    <TableCell className="px-5 font-mono text-sm whitespace-nowrap">{formatNPR(booking.total)}</TableCell>
                    <TableCell className="px-5">
                      <Badge variant={meta.badge}>{meta.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected
            ? "Live bookings from the SQL Server backend. Tour edits stay in this tab."
            : "Backend not reachable — showing sample data. Start the API to load real bookings."}
        </p>
      </main>
    </>
  );
}
