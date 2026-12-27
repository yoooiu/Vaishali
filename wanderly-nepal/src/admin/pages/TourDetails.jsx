import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { activeBookingsForTour, formatNPR } from "../data";

function FactRow({ label, value, mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono text-sm font-medium" : "text-sm font-semibold"}>{value}</span>
    </div>
  );
}

export function TourDetails({ tour, bookings }) {
  if (!tour) {
    return (
      <>
        <PageHeader title="Tour not found" subtitle="This sample tour does not exist." />
        <main className="px-6 pt-6 pb-10 lg:px-8">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">Pick a tour from the Tours page.</p>
            <Button variant="secondary" size="sm" className="mt-4" asChild>
              <a href="#/tours">Back to Tours</a>
            </Button>
          </Card>
        </main>
      </>
    );
  }

  const tripBookings = activeBookingsForTour(bookings, tour.id);
  const revenue = tripBookings.reduce((sum, booking) => sum + booking.total, 0);
  const nextDeparture = tour.departures[0] ?? "—";

  return (
    <>
      <PageHeader
        title={tour.title}
        subtitle={`Tour details · ${tour.category} · ${tour.published ? "Published" : "Draft"}`}
      >
        <Button variant="secondary" asChild>
          <a href="#/tours">
            <ArrowLeft />
            All tours
          </a>
        </Button>
        <Button variant="secondary" asChild>
          <a href="./index.html" target="_blank" rel="noreferrer">
            Preview on site
            <ArrowUpRight />
          </a>
        </Button>
        <Button asChild>
          <a href={`#/tours/${tour.id}/edit`}>
            Edit tour
            <ArrowRight />
          </a>
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:flex-row lg:items-start lg:px-8">
        {/* Left column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="overflow-hidden">
            <img src={tour.image} alt={tour.imageAlt} className="h-[260px] w-full object-cover" />
            <div className="flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={tour.published ? "success" : "neutral"}>{tour.published ? "Published" : "Draft"}</Badge>
                <Badge variant="secondary">{tour.category}</Badge>
                <Badge variant="neutral">{tour.days} days</Badge>
              </div>
              <p className="text-lg font-semibold leading-snug">{tour.summary}</p>
              <p className="text-base text-muted-foreground">{tour.description}</p>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <CardTitle>Highlights</CardTitle>
            <ul className="flex flex-col gap-2.5">
              {tour.highlights.map((highlight, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span className="text-sm">{highlight}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <CardTitle>What’s included</CardTitle>
            {tour.included?.length ? (
              <ul className="flex flex-col gap-2.5">
                {tour.included.map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No included items yet. Add them from Edit tour.
              </p>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-0.5 px-5 py-4">
              <CardTitle>Departures</CardTitle>
              <CardDescription>{tour.departures.length} scheduled departures · seats are sample data</CardDescription>
            </div>
            <Table className="min-w-[460px]">
              <TableHeader>
                <TableRow className="border-y border-border bg-background hover:bg-background">
                  <TableHead className="px-5 py-2.5">Date</TableHead>
                  <TableHead className="w-[140px] px-5 py-2.5">Seats left</TableHead>
                  <TableHead className="w-[130px] px-5 py-2.5">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tour.departures.map((date, index) => {
                  const seats = tour.seats[index] ?? 0;
                  const fillingFast = seats <= 6;
                  return (
                    <TableRow key={`${date}-${index}`} className="hover:bg-background/60">
                      <TableCell className="px-5 text-sm whitespace-nowrap">{date}</TableCell>
                      <TableCell className="px-5 text-sm whitespace-nowrap text-muted-foreground">{seats} seats left</TableCell>
                      <TableCell className="px-5">
                        <Badge variant={fillingFast ? "warn" : "success"}>{fillingFast ? "Filling fast" : "Open"}</Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </div>

        {/* Right column */}
        <div className="flex w-full flex-col gap-6 lg:w-[360px] lg:shrink-0">
          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Pricing &amp; details</CardTitle>
            <div className="flex flex-col gap-0.5">
              <span className="text-[28px] font-bold leading-tight tracking-tight">{formatNPR(tour.price)}</span>
              <span className="text-sm text-muted-foreground">per person · {tour.days} days</span>
            </div>
            <div className="h-px w-full bg-border" />
            <div className="flex flex-col gap-3">
              <FactRow label="Duration" value={`${tour.days} days`} />
              <FactRow label="Trip length" value={`${Math.max(tour.days - 1, 0)} nights`} />
              <FactRow label="Group size" value={`Up to ${tour.group} guests`} />
              <FactRow label="Category" value={tour.category} />
              <FactRow label="Rating" value={`${tour.rating} · ${tour.reviews} reviews`} />
              <FactRow label="Next departure" value={nextDeparture} />
              <FactRow label="Tour ID" value={tour.id} mono />
            </div>
            <div className="h-px w-full bg-border" />
            <p className="text-sm font-semibold">Bookings for this trip</p>
            <div className="flex flex-col gap-3">
              <FactRow label="Bookings · sample data" value={tripBookings.length} />
              <FactRow label="Revenue · sample data" value={formatNPR(revenue)} />
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
