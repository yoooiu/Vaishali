import { useMemo, useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";

export function Categories({ categories, tourCategories = [], onAdd, onRemove, connected }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const usedSet = useMemo(
    () => new Set(tourCategories.map((item) => String(item || "").trim().toLowerCase())),
    [tourCategories]
  );
  const addedCount = useMemo(
    () => categories.filter((category) => !usedSet.has(String(category || "").trim().toLowerCase())).length,
    [categories, usedSet]
  );

  async function handleAdd(event) {
    event.preventDefault();
    const value = name.trim();
    if (!value || saving) return;
    setSaving(true);
    const ok = await onAdd(value);
    setSaving(false);
    if (ok !== false) setName("");
  }

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle={`${categories.length} categories · ${addedCount} added`}
      />
      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1">
            <CardTitle>Add a new category</CardTitle>
            <CardDescription>
              New categories show up in the category field when you create or edit a tour.
            </CardDescription>
          </div>
          <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground" htmlFor="new-category">
                Category name
              </label>
              <Input
                id="new-category"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Luxury escapes"
                aria-label="New category name"
              />
            </div>
            <Button type="submit" disabled={!name.trim() || saving}>
              <Plus />
              {saving ? "Adding…" : "Add category"}
            </Button>
          </form>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex flex-col gap-0.5 px-5 py-4">
            <CardTitle>All categories</CardTitle>
            <CardDescription>Categories come from your tours and from categories you add here.</CardDescription>
          </div>
          {categories.length ? (
            <ul className="flex flex-col divide-y divide-border">
              {categories.map((category) => {
                const inUse = usedSet.has(String(category || "").trim().toLowerCase());
                return (
                  <li key={category} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span className="flex items-center gap-3">
                      <Tag className="size-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{category}</span>
                      {inUse ? <Badge variant="success">In use</Badge> : <Badge variant="neutral">Added</Badge>}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-danger"
                      onClick={() => onRemove(category)}
                      aria-label={`Remove ${category}`}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No categories yet.</p>
          )}
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected
            ? "Categories are saved in the SQL Server backend and shared with all admins."
            : "Backend not reachable — showing sample data."}
        </p>
      </main>
    </>
  );
}