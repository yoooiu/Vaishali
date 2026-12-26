import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { activeBookingsForTour, formatNPR } from "../data";

export function Tours({ tours, bookings, connected }) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const categories = useMemo(() => [...new Set(tours.map((tour) => tour.category))], [tours]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tours.filter((tour) => {
      if (q) {
        const haystack = `${tour.title} ${tour.location} ${tour.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (categoryFilter !== "all" && tour.category !== categoryFilter) return false;
      if (statusFilter === "published" && !tour.published) return false;
      if (statusFilter === "draft" && tour.published) return false;
      return true;
    });
  }, [tours, query, categoryFilter, statusFilter]);

  const hasFilters = query.trim() !== "" || categoryFilter !== "all" || statusFilter !== "all";
  const publishedCount = tours.filter((tour) => tour.published).length;

  function clearFilters() {
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  }

  return (
    <>
      <PageHeader
        title="Tours"
        subtitle={`${tours.length} tours · ${categories.length} categories · ${publishedCount} published`}
      >
        <Button asChild>
          <a href="#/tours/new">
            <Plus />
            New tour
          </a>
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-0.5 px-5 py-4">
            <CardTitle>All tours</CardTitle>
            <CardDescription>
              Showing {filtered.length} of {tours.length} tours · {connected ? "SQL Server" : "sample data"}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-y border-border bg-background px-5 py-3">
            <div className="relative w-full sm:w-[280px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tours by name, place or category…"
                className="pl-9"
                aria-label="Search tours"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filter by category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[160px]" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={clearFilters} disabled={!hasFilters}>
              Clear filters
            </Button>
          </div>

          <Table className="min-w-[920px]">
            <TableHeader>
              <TableRow className="border-b border-border bg-background hover:bg-background">
                <TableHead className="px-5 py-2.5">Tour</TableHead>
                <TableHead className="w-[170px] px-5 py-2.5">Category</TableHead>
                <TableHead className="w-[64px] px-5 py-2.5">Days</TableHead>
                <TableHead className="w-[130px] px-5 py-2.5">Price</TableHead>
                <TableHead className="w-[90px] px-5 py-2.5">Bookings</TableHead>
                <TableHead className="w-[110px] px-5 py-2.5">Status</TableHead>
                <TableHead className="w-[130px] px-5 py-2.5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((tour) => (
                  <TableRow key={tour.id} className="hover:bg-background/60">
                    <TableCell className="px-5">
                      <a href={`#/tours/${tour.id}`} className="group flex items-center gap-3">
                        <span className="h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-background">
                          {tour.image ? (
                            <img src={tour.image} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold group-hover:underline">{tour.title}</span>
                          <span className="truncate text-xs text-muted-foreground">{tour.location}</span>
                        </span>
                      </a>
                    </TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap text-muted-foreground">{tour.category}</TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap">{tour.days} days</TableCell>
                    <TableCell className="px-5 font-mono text-sm whitespace-nowrap">{formatNPR(tour.price)}</TableCell>
                    <TableCell className="px-5 text-sm font-semibold whitespace-nowrap">
                      {activeBookingsForTour(bookings, tour.id).length}
                    </TableCell>
                    <TableCell className="px-5">
                      <Badge variant={tour.published ? "success" : "neutral"}>
                        {tour.published ? "Published" : "Draft"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-5">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <a href={`#/tours/${tour.id}`} title={`View ${tour.title}`} aria-label={`View ${tour.title}`}>
                            <Eye />
                          </a>
                        </Button>
                        <Button variant="secondary" size="sm" asChild>
                          <a href={`#/tours/${tour.id}/edit`} title={`Edit ${tour.title}`} aria-label={`Edit ${tour.title}`}>
                            <Pencil />
                            Edit
                          </a>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    {tours.length
                      ? "No tours match these filters. Try Clear filters."
                      : "No tours yet. Click New tour to add the first one."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected
            ? "Live tours from the SQL Server backend. Changes save to the database and show on the home page."
            : "Backend not reachable — showing sample data. Start the API to load your real tours."}
        </p>
      </main>
    </>
  );
}
