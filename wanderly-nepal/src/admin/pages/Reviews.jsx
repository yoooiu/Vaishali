import { useMemo, useState } from "react";
import { Search, Star, Trash2, Check, Clock } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { cn } from "../lib/utils";

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn("size-3.5", value <= rating ? "fill-sun text-sun" : "text-border")}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function ratingBadge(rating) {
  const num = Number(rating) || 0;
  if (num >= 4) return <Badge variant="secondary" className="text-xs">Approved</Badge>;
  return <Badge variant="destructive" className="text-xs">Pending</Badge>;
}

export function Reviews({ reviews, connected, onDelete, onApprove, onHide }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter((review) =>
      `${review.name} ${review.tour} ${review.text}`.toLowerCase().includes(q)
    );
  }, [reviews, query]);

  const pendingCount = reviews.filter((r) => !r.IsApproved).length;
  const approvedCount = reviews.filter((r) => r.IsApproved).length;
  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / reviews.length).toFixed(1)
    : "0.0";
  const fiveStar = reviews.filter((review) => Number(review.rating) === 5).length;
  const lowRated = reviews.filter((review) => Number(review.rating) <= 3).length;

  const summary = [
    { key: "all", label: "All reviews", value: reviews.length },
    { key: "average", label: "Average rating", value: `${average} / 5` },
    { key: "five", label: "5-star reviews", value: fiveStar },
    { key: "low", label: "3 stars or lower", value: lowRated },
  ];

  return (
    <>
      <PageHeader
        title="Reviews"
        subtitle={`${reviews.length} reviews · ${connected ? "Live from SQL Server" : "Sample data — backend not connected"}`}
      >
        <div className="relative w-full sm:w-[280px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, tour or text…"
            className="pl-9"
            aria-label="Search reviews"
          />
        </div>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Review summary">
          {summary.map((tile) => (
            <Card key={tile.key} className="flex items-center justify-between gap-3 px-5 py-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-muted-foreground">{tile.label}</span>
                <span className="text-2xl font-bold leading-tight tracking-tight">{tile.value}</span>
              </div>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Star className="size-4" aria-hidden="true" />
              </span>
            </Card>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Review status">
          <Card className="flex items-center justify-between gap-3 px-5 py-4">
            <span className="text-sm font-medium text-muted-foreground">Pending</span>
            <Badge variant="destructive" className="text-xs">
              {pendingCount}
            </Badge>
          </Card>
          <Card className="flex items-center justify-between gap-3 px-5 py-4">
            <span className="text-sm font-medium text-muted-foreground">Approved</span>
            <Badge variant="secondary" className="text-xs">
              {approvedCount}
            </Badge>
          </Card>
        </section>

        <Card className="overflow-hidden">
          <div className="flex flex-col gap-0.5 px-5 py-4">
            <CardTitle>Guest reviews</CardTitle>
            <CardDescription>
              New reviews from the home page appear here. Showing {filtered.length} of {reviews.length}.
            </CardDescription>
          </div>

          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="border-y border-border bg-background hover:bg-background">
                <TableHead className="w-[170px] px-5 py-2.5">Guest</TableHead>
                <TableHead className="w-[220px] px-5 py-2.5">Tour</TableHead>
                <TableHead className="w-[130px] px-5 py-2.5">Rating</TableHead>
                <TableHead className="px-5 py-2.5">Review</TableHead>
                <TableHead className="w-[130px] px-5 py-2.5">Date</TableHead>
                <TableHead className="w-[80px] px-5 py-2.5">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((review) => (
                  <TableRow key={review.id} className="hover:bg-background/60">
                    <TableCell className="px-5 text-sm font-semibold">{review.name}</TableCell>
                    <TableCell className="px-5 text-sm text-muted-foreground">{review.tour || "Nepal trip"}</TableCell>
                    <TableCell className="px-5">
                      <span className="flex items-center gap-2">
                        <Stars rating={Number(review.rating) || 0} />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {review.rating}/5
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="px-5 text-sm text-muted-foreground">
                      <span className="line-clamp-2 max-w-[420px]">{review.text}</span>
                    </TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </TableCell>
                    <TableCell className="px-5">
                      <div className="flex gap-1">
                        {review.IsApproved ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-secondary"
                            onClick={() => onHide?.(review.id)}
                            aria-label={`Hide the review from ${review.name}`}
                          >
                            <Clock />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover-text-primary"
                            onClick={() => onApprove?.(review.id)}
                            aria-label={`Approve the review for ${review.name}`}
                          >
                            <Check />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No reviews match this search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected}
            ? "Live reviews from the SQL Server backend. Use the approve/hide actions in the admin panel."
            : "Backend not reachable — showing sample reviews. Start the API to load real reviews."
        </p>
      </main>
    </>
  );
}