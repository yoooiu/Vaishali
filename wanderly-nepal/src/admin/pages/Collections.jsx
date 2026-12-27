import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export function Collections({ collections, connected, onDelete }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter((collection) =>
      `${collection.name} ${collection.title} ${collection.description}`.toLowerCase().includes(q)
    );
  }, [collections, query]);

  const publishedCount = collections.filter((collection) => collection.published).length;

  return (
    <>
      <PageHeader
        title="Collections"
        subtitle={`${collections.length} collections · ${publishedCount} published · ${collections.length - publishedCount} draft`}
      >
        <Button asChild>
          <a href="#/collections/new">
            <Plus />
            New collection
          </a>
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:px-8">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-0.5 px-5 py-4">
            <CardTitle>All collections</CardTitle>
            <CardDescription>Click a collection or Edit to change it.</CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-y border-border bg-background px-5 py-3">
            <div className="relative w-full sm:w-[280px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search collection or place…"
                className="pl-9"
                aria-label="Search collections"
              />
            </div>
          </div>

          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow className="border-b border-border bg-background hover:bg-background">
                <TableHead className="px-5 py-2.5">Collection</TableHead>
                <TableHead className="w-[170px] px-5 py-2.5">Name</TableHead>
                <TableHead className="w-[110px] px-5 py-2.5">Status</TableHead>
                <TableHead className="w-[110px] px-5 py-2.5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length ? (
                filtered.map((collection) => (
                  <TableRow key={collection.id} className="hover:bg-background/60">
                    <TableCell className="px-5">
                      <a href={`#/collections/${collection.id}`} className="group flex items-center gap-3">
                        {collection.image ? (
                          <img
                            src={collection.image}
                            alt=""
                            className="h-11 w-16 shrink-0 rounded-md border border-border object-cover"
                          />
                        ) : null}
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-sm font-semibold group-hover:underline">{collection.title || collection.name}</span>
                          <span className="text-xs text-muted-foreground">{collection.bestTime}</span>
                        </span>
                      </a>
                    </TableCell>
                    <TableCell className="px-5 text-sm whitespace-nowrap text-muted-foreground">{collection.name}</TableCell>
                    <TableCell className="px-5">
                      <Badge variant={collection.published ? "success" : "neutral"}>
                        {collection.published ? "Published" : "Draft"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-5">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="secondary" size="sm" asChild>
                          <a href={`#/collections/${collection.id}/edit`} aria-label={`Edit ${collection.name}`}>
                            <Pencil />
                            Edit
                          </a>
                        </Button>
                        {onDelete ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-danger"
                            onClick={() => onDelete(collection.id)}
                            aria-label={`Delete ${collection.name}`}
                          >
                            <Trash2 />
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No collections match your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        <p className="text-[13px] text-muted-foreground">
          {connected
            ? "Live collections from the SQL Server backend. Edits save to the database and show on the home page."
            : "Backend not reachable — showing sample data."}
        </p>
      </main>
    </>
  );
}