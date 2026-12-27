import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Images, Plus, Upload, X } from "lucide-react";
import { TOUR_IMAGE_OPTIONS } from "../data";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";

export function EditCollection({ collection, categories = [], connected, onSave, onUpload, onInfo, mode = "edit" }) {
  const isNew = mode === "new";
  const [image, setImage] = useState(collection.image || "");
  const [showGallery, setShowGallery] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);
  const [name, setName] = useState(collection.name);
  const [kicker, setKicker] = useState(collection.kicker || "");
  const [title, setTitle] = useState(collection.title || "");
  const [imageAlt, setImageAlt] = useState(collection.imageAlt || "");
  const [description, setDescription] = useState(collection.description || "");
  const [bestTime, setBestTime] = useState(collection.bestTime || "");
  const [length, setLength] = useState(collection.length || "");
  const [highlights, setHighlights] = useState([...(collection.highlights ?? [])]);
  const [published, setPublished] = useState(collection.published);
  const [errors, setErrors] = useState({});

  const initialRef = useRef({
    name: collection.name,
    kicker: collection.kicker || "",
    title: collection.title || "",
    image: collection.image || "",
    imageAlt: collection.imageAlt || "",
    description: collection.description || "",
    bestTime: collection.bestTime || "",
    length: collection.length || "",
    highlights: [...(collection.highlights ?? [])],
    published: collection.published,
  });

  const current = { name, kicker, title, image, imageAlt, description, bestTime, length, highlights, published };
  const dirty = JSON.stringify(initialRef.current) !== JSON.stringify(current);

  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  }

  function validate() {
    const next = {};
    if (name.trim().length < 2) next.name = "Enter a collection name (at least 2 characters).";
    if (title.trim().length < 2) next.title = "Enter a title (at least 2 characters).";
    if (highlights.map((item) => item.trim()).filter(Boolean).length === 0) {
      next.highlights = "Add at least one highlight.";
    }
    return next;
  }

  function updateHighlight(index, value) {
    setHighlights((list) => list.map((item, i) => (i === index ? value : item)));
  }

  function removeHighlight(index) {
    const value = (highlights[index] || "").trim();
    if (value && !window.confirm(`Remove this highlight?\n\n“${value}”`)) return;
    setHighlights((list) => list.filter((_, i) => i !== index));
    clearError("highlights");
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError("");
    if (!file.type.startsWith("image/")) {
      setUploadError("Choose an image file (JPG, PNG, WEBP or GIF).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }
    if (!onUpload) {
      setUploadError("Image upload is not available right now.");
      return;
    }
    setUploading(true);
    try {
      const url = await onUpload(file);
      setImage(url);
      setShowGallery(false);
    } catch (error) {
      setUploadError(error.message || "Could not upload image.");
    } finally {
      setUploading(false);
    }
  }

  function handleSave() {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).some((key) => nextErrors[key])) {
      onInfo("Check the highlighted fields before saving.");
      return;
    }
    const updated = {
      ...collection,
      name: name.trim(),
      kicker: kicker.trim(),
      title: title.trim(),
      image: image.trim() || undefined,
      imageAlt: imageAlt.trim(),
      description: description.trim(),
      bestTime: bestTime.trim(),
      length: length.trim(),
      highlights: highlights.map((item) => item.trim()).filter(Boolean),
      published,
    };
    onSave(updated);
  }

  return (
    <>
      <PageHeader
        title={isNew ? "New collection" : "Edit collection"}
        subtitle={
          isNew
            ? "Create a new collection · shown in 'Find your kind of escape' on the home page"
            : `${collection.name} · ${collection.published ? "Published" : "Draft"}`
        }
      >
        <Button variant="secondary" asChild>
          <a href={isNew ? "#/collections" : `#/collections/${collection.id}`}>
            <ArrowLeft />
            Cancel
          </a>
        </Button>
        <Button onClick={handleSave}>
          <Check />
          {isNew ? "Create collection" : "Save changes"}
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:flex-row lg:items-start lg:px-8">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <CardTitle>Cover image</CardTitle>
              <p className="text-[13px] text-muted-foreground">
                Shown on the collection card. Use a landscape photo.
              </p>
            </div>
            {image ? (
              <img
                src={image}
                alt="Collection cover preview"
                className="aspect-[16/10] w-full rounded-lg border border-border object-cover"
              />
            ) : (
              <div className="grid aspect-[16/10] w-full place-items-center rounded-lg border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
                Default image will be used.
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload />
                {uploading ? "Uploading…" : "Upload image"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowGallery((value) => !value)}
              >
                <Images />
                {showGallery ? "Hide gallery" : "Choose image"}
              </Button>
            </div>
            {uploadError ? (
              <p role="alert" className="text-sm font-medium text-danger">
                {uploadError}
              </p>
            ) : null}
            {showGallery ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TOUR_IMAGE_OPTIONS.map((option) => {
                  const selected = image === option.path || image === option.image;
                  return (
                    <button
                      key={option.path}
                      type="button"
                      onClick={() => {
                        setImage(option.path);
                        setShowGallery(false);
                        setUploadError("");
                      }}
                      className={`group relative overflow-hidden rounded-lg border text-left transition-colors ${
                        selected
                          ? "border-primary ring-2 ring-ring/30"
                          : "border-border hover:border-primary/60"
                      }`}
                    >
                      <img
                        src={option.image}
                        alt={option.label}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <span className="block px-2 py-1.5 text-xs font-medium text-foreground">
                        {option.label}
                      </span>
                      {selected ? (
                        <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Basic details</CardTitle>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-name">Name (category)</Label>
              <Input
                id="collection-name"
                list="collection-name-options"
                value={name}
                aria-invalid={errors.name ? "true" : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                placeholder="Pick a tour category or type a new one"
              />
              <datalist id="collection-name-options">
                {(categories || []).map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
              {errors.name ? (
                <p role="alert" className="text-[13px] font-medium text-danger">
                  {errors.name}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-kicker">Kicker</Label>
              <Input
                id="collection-kicker"
                value={kicker}
                onChange={(event) => setKicker(event.target.value)}
                placeholder="e.g. Collection · 2 trips"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-title">Title (HTML allowed)</Label>
              <textarea
                id="collection-title"
                value={title}
                aria-invalid={errors.title ? "true" : undefined}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearError("title");
                }}
                rows={3}
                placeholder="e.g. Himalayan sunrises.<br /><em>Zero guesswork.</em>"
                className="flex min-h-[80px] w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
              />
              {errors.title ? (
                <p role="alert" className="text-[13px] font-medium text-danger">
                  {errors.title}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-imagealt">Image alt text</Label>
              <Input
                id="collection-imagealt"
                value={imageAlt}
                onChange={(event) => setImageAlt(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-description">Description</Label>
              <textarea
                id="collection-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={5}
                className="flex min-h-[110px] w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
              />
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Details</CardTitle>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-besttime">Best time</Label>
              <Input
                id="collection-besttime"
                value={bestTime}
                onChange={(event) => setBestTime(event.target.value)}
                placeholder="e.g. Mar–May & Oct–Nov"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="collection-length">Trip length</Label>
              <Input
                id="collection-length"
                value={length}
                onChange={(event) => setLength(event.target.value)}
                placeholder="e.g. 4–5 days"
              />
            </div>

            <div className="flex flex-col gap-3">
              <Label>Highlights</Label>
              {highlights.map((highlight, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <Input
                    value={highlight}
                    onChange={(event) => updateHighlight(index, event.target.value)}
                    aria-label={`Highlight ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    onClick={() => removeHighlight(index)}
                    aria-label={`Remove highlight ${index + 1}`}
                  >
                    <X />
                  </Button>
                </div>
              ))}
            </div>
            {errors.highlights ? (
              <p role="alert" className="text-[13px] font-medium text-danger">
                {errors.highlights}
              </p>
            ) : null}
            <div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setHighlights((list) => [...list, ""]);
                  clearError("highlights");
                }}
              >
                <Plus />
                Add highlight
              </Button>
            </div>
          </Card>
        </div>

        <div className="flex w-full flex-col gap-6 lg:w-[360px] lg:shrink-0">
          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Published status</CardTitle>
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="collection-published" className="text-sm font-semibold">
                  {published ? "Published" : "Draft"}
                </Label>
                <p className="text-xs text-muted-foreground">
                  {published ? "Visible on the public website." : "Hidden from the public website."}
                </p>
              </div>
              <Switch
                id="collection-published"
                checked={published}
                onCheckedChange={(next) => {
                  const nameValue = name.trim() || "this collection";
                  const question = next
                    ? `Publish “${nameValue}”? It will show on the public website.`
                    : `Unpublish “${nameValue}”? It will be hidden from the public website.`;
                  if (window.confirm(question)) setPublished(next);
                }}
                aria-label="Published status"
              />
            </div>
          </Card>

          <p className="text-[13px] text-muted-foreground">
            {connected
              ? isNew
                ? "The new collection saves to SQL Server and shows on the home page."
                : "Changes save to SQL Server and show on the home page."
              : "Backend not reachable — changes stay in this tab only."}
          </p>
        </div>
      </main>
    </>
  );
}