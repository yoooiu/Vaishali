import { Home, MapPin, Calendar, Mail, Globe, Settings } from "lucide-react";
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
    ? "Sample data"
    : apiSource === "local"
      ? "Local SQL Server"
      : apiSource === "online"
        ? "Online SQL Server"
        : "SQL Server";
  const sourceNote = !connected
    ? "Backend not reachable. Showing sample data."
    : apiSource === "local"
      ? "Using 7RU7H\\SQLServer on this computer."
      : apiSource === "online"
        ? "Using the online database."
        : "Bookings load from the .NET backend.";
  const mainItems = [
    { key: "overview", label: "Overview", icon: Home, href: "#/overview" },
    { key: "tours", label: "Tours", icon: MapPin, href: "#/tours", count: counts.tours },
    { key: "bookings", label: "Bookings", icon: Calendar, href: "#/bookings", count: counts.bookings },
    {
      key: "enquiries",
      label: "Enquiries",
      icon: Mail,
      onClick: () => onInfo("The Enquiries page is not part of this demo."),
    },
  ];

  const secondaryItems = [
    { key: "website", label: "Website", icon: Globe, href: "./index.html" },
    {
      key: "settings",
      label: "Settings",
      icon: Settings,
      onClick: () => onInfo("The Settings page is not part of this demo."),
    },
  ];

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
          <p className="text-sm font-semibold">{sourceLabel}</p>
          <p className="text-xs text-muted-foreground">{sourceNote}</p>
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
          {mainItems.slice(0, 3).map((item) => {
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
