export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-4 lg:px-8">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight lg:text-[32px]">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </header>
  );
}
