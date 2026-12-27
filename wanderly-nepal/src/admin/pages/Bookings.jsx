import { useMemo, useState } from "react";
import { Download, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { STATUS_META, formatNPR } from "../data";
import { cn } from "../lib/utils";

const PAGE_SIZE = 8;

export function Bookings({ tours, bookings, connected, onStatusChange, onDelete, onInfo }) {
  const [query, setQuery] = useState("");
  const [tourFilter, setTourFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departureFilter, setDepartureFilter] = useState("all");
  const [page, setPage] = useState(1);

  const tourTitle = useMemo(() => Object.fromEntries(tours.map((tour) => [tour.id, tour.title])), [tours]);
  const departures = useMemo(() => [...new Set(bookings.map((booking) => booking.departure))], [bookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (q) {
        const haystack = `${booking.guest} ${tourTitle[booking.tourId] ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (tourFilter !== "all" && booking.tourId !== tourFilter) return false;
      if (statusFilter !== "all" && booking.status !== statusFilter) return false;
      if (departureFilter !== "all" && booking.departure !== departureFilter) return false;
      return true;
    });
  }, [bookings, query, tourFilter, statusFilter, departureFilter, tourTitle]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  const hasFilters = query.trim() !== "" || tourFilter !== "all" || statusFilter !== "all" || departureFilter !== "all";

  const summary = [
    { key: "all", label: "All bookings", value: bookings.length },
    { key: "confirmed", label: "Confirmed", value: bookings.filter((b) => b.status === "confirmed").length },
    { key: "pending", label: "Pending", value: bookings.filter((b) => b.status === "pending").length },
    { key: "cancelled", label: "Cancelled", value: bookings.filter((b) => b.status === "cancelled").length },
  ];

  function clearFilters() {
    setQuery("");
    setTourFilter("all");
    setStatusFilter("all");
    setDepartureFilter("all");
    setPage(1);
  }

  function exportCsv() {
    const header = ["Guest", "Tour", "Departure", "Guests", "Total (NPR)", "Status"];
    const lines = filtered.map((booking) => [
      booking.guest,
      tourTitle[booking.tourId] ?? booking.tourId,
      booking.departure,
      booking.guests,
      booking.total,
      STATUS_META[booking.status].label,
    ]);
    const csv = [header, ...lines]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "vaishali-holidays-bookings-sample.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle={`${bookings.length} bookings · ${connected ? "Live from SQL Server" : "Sample data — backend not connected"}`}
      >
        <Button variant="secondary" onClick={exportCsv} disabled={!filtered.length}>
          <Download />
          Export
        </Button>
        <Button onClick={() => onInfo("Adding bookings is not part of this demo.")}>
          <Plus />
          New booking
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        {/* Status summary */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Booking status summary">
          {summary.map((tile) => {
            const meta = STATUS_META[tile.key];
            return (
              <Card key={tile.key} className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-muted-foreground">{meta.label}</span>
                  <span className="text-2xl font-bold leading-tight tracking-tight">{tile.value}</span>
                </div>
                <span className={cn("size-2.5 rounded-full", meta.dot)} />
              </Card>
            );
          })}
        </section>

        {/* Bookings table */}
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-0.5 px-5 py-4">
            <CardTitle>All bookings</CardTitle>
            <CardDescription>
              Showing {filtered.length ? start + 1 : 0}–{start + rows.length} of {filtered.length} · {connected ? "SQL Server" : "sample data"}
            </CardDescription>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 border-y border-border bg-background px-5 py-3">
            <div className="relative w-full sm:w-[280px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search guest or tour…"
                className="pl-9"
                aria-label="Search bookings by guest or tour"
              />
            </div>
            <Select
              value={tourFilter}
              onValueChange={(value) => {
                setTourFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filter by tour">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All tours</SelectItem>
                {tours.map((tour) => (
                  <SelectItem key={tour.id} value={tour.id}>
                    {tour.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[170px]" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={departureFilter}
              onValueChange={(value) => {
                setDepartureFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px]" aria-label="Filter by departure">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any departure</SelectItem>
                {departures.map((date) => (
                  <SelectItem key={date} value={date}>
                    {date}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={clearFilters} disabled={!hasFilters}>
              Clear filters
            </Button>
          </div>

          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="border-b border-border bg-background hover:bg-background">
                <TableHead className="w-[190px] px-5 py-2.5">Guest</TableHead>
                <TableHead className="px-5 py-2.5">Tour</TableHead>
                <TableHead className="w-[150px] px-5 py-2.5">Departure</TableHead>
                <TableHead className="w-[80px] px-5 py-2.5">Guests</TableHead>
                <TableHead className="w-[140px] px-5 py-2.5">Total</TableHead>
                <TableHead className="w-[120px] px-5 py-2.5">Status</TableHead>
                <TableHead className="w-[60px] px-5 py-2.5">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((booking) => {
                  const meta = STATUS_META[booking.status];
                  return (
                    <TableRow key={booking.id} className="hover:bg-background/60">
                      <TableCell className="px-5 text-sm font-semibold">{booking.guest}</TableCell>
                      <TableCell className="px-5 text-sm text-muted-foreground">
                        <a href={`#/tours/${booking.tourId}`} className="hover:text-foreground hover:underline">
                          {tourTitle[booking.tourId] ?? booking.tourId}
                        </a>
                      </TableCell>
                      <TableCell className="px-5 text-sm whitespace-nowrap">{booking.departure}</TableCell>
                      <TableCell className="px-5 text-sm whitespace-nowrap">{booking.guests}</TableCell>
                      <TableCell className="px-5 font-mono text-sm whitespace-nowrap">{formatNPR(booking.total)}</TableCell>
                      <TableCell className="px-5">
                        <Select
                          value={booking.status}
                          onValueChange={(value) => onStatusChange?.(booking.id, value)}
                        >
                          <SelectTrigger
                            className="h-8 w-[130px] text-xs"
                            aria-label={`Status for ${booking.guest}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="px-5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => onDelete?.(booking.id)}
                          aria-label={`Delete the booking from ${booking.guest}`}
                        >
                          <Trash2 />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                                      <TableCell colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No bookings match these filters. Try Clear filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <span className="text-sm text-muted-foreground">
              Showing {filtered.length ? start + 1 : 0}–{start + rows.length} of {filtered.length} bookings
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                Previous
              </Button>
              <Button variant="secondary" size="sm" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>
                Next
              </Button>
            </div>
          </div>
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected
            ? "Live bookings from the SQL Server backend."
            : "Backend not reachable — showing sample data. Start the API to load real bookings."}
        </p>
      </main>
    </>
  );
}
