import { Home, MapPin, Calendar, Globe, Star, Layers, Tag } from "lucide-react";
import { cn } from "../lib/utils";

const CAPTION = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/images/logo.webp"
        alt="Vaishali Holidays — Explore Nepal. Experience More."
        width="447"
        height="304"
        className="h-12 w-auto"
      />
    </div>
  );
}

export function Sidebar({ active, counts, connected, apiSource, onInfo, onLogout }) {
  const sourceLabel = !connected
    ? "Offline — using sample data"
    : apiSource === "local"
      ? "Connected to local database"
      : apiSource === "online"
        ? "Connected to live database"
        : "Connected to database";
  const sourceNote = !connected
    ? "The API did not answer. Numbers below are sample data."
    : apiSource === "local"
      ? "Using the SQL Server database on this computer."
      : apiSource === "online"
        ? "Using the live online database."
        : "Bookings and tours load from the .NET backend.";
  const statusDot = !connected ? "bg-danger" : "bg-success";
  const mainItems = [
    { key: "overview", label: "Overview", icon: Home, href: "#/overview" },
    { key: "tours", label: "Tours", icon: MapPin, href: "#/tours", count: counts.tours },
    { key: "categories", label: "Categories", icon: Tag, href: "#/categories", count: counts.categories },
    { key: "collections", label: "Collections", icon: Layers, href: "#/collections", count: counts.collections },
    { key: "bookings", label: "Bookings", icon: Calendar, href: "#/bookings", count: counts.bookings },
    { key: "reviews", label: "Reviews", icon: Star, href: "#/reviews", count: counts.reviews },
  ];

  const secondaryItems = [{ key: "website", label: "Website", icon: Globe, href: "./index.html" }];

  function itemClass(key) {
    return cn(
      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors",
      active === key
        ? "bg-primary font-semibold text-primary-foreground"
        : "font-medium text-foreground hover:bg-background"
    );
  }

  function renderItem(item) {
    const Icon = item.icon;
    const isActive = active === item.key;
    const content = (
      <>
        <span className="flex items-center gap-3">
          <Icon className={cn("size-[18px]", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
          {item.label}
        </span>
        {item.count !== undefined ? (
          <span className={cn("text-xs font-semibold tracking-[0.08em]", isActive ? "text-primary-foreground" : "text-muted-foreground")}>
            {item.count}
          </span>
        ) : null}
        {item.soon ? (
          <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Coming soon
          </span>
        ) : null}
      </>
    );

    if (item.href) {
      return (
        <li key={item.key}>
          <a href={item.href} className={itemClass(item.key)} aria-current={isActive ? "page" : undefined}>
            {content}
          </a>
        </li>
      );
    }

    return (
      <li key={item.key}>
        <button type="button" className={itemClass(item.key)} onClick={item.onClick}>
          {content}
        </button>
      </li>
    );
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-surface px-4 py-6 lg:flex">
        <Brand />
        <p className={cn(CAPTION, "px-3")}>Workspace</p>
        <ul className="flex flex-col gap-1">{mainItems.map(renderItem)}</ul>
        <div className="h-px w-full bg-border" />
        <ul className="flex flex-col gap-1">{secondaryItems.map(renderItem)}</ul>
        <div className="flex-1" />
        <div className="rounded-[10px] bg-background p-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className={cn("size-2 shrink-0 rounded-full", statusDot)} aria-hidden="true" />
            {sourceLabel}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{sourceNote}</p>
        </div>
        <div className="h-px w-full bg-border" />
        <div className="flex items-center gap-2.5 px-1">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold tracking-[0.08em] text-primary">
            AS
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">Aarav Shrestha</span>
            <span className="text-xs font-semibold tracking-wide text-muted-foreground">Owner</span>
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="ml-auto text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-border bg-surface lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Brand />
          <div className="flex items-center gap-4">
            <a href="./index.html" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Website
            </a>
            <button
              type="button"
              onClick={onLogout}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Log out
            </button>
          </div>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-3 pb-2" aria-label="Admin pages">
          {mainItems.map((item) => {
            const isActive = active === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-sm",
                  isActive ? "bg-primary font-semibold text-primary-foreground" : "font-medium text-foreground hover:bg-background"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </>
  );
}
