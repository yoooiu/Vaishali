import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Images, Plus, Upload, X } from "lucide-react";
import { TOUR_IMAGE_OPTIONS } from "../data";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const CAPTION = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function isValidDepartureDate(text) {
  const match = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/.exec(String(text || "").trim());
  if (!match) return false;
  const month = MONTHS.indexOf(match[1].toLowerCase());
  const day = Number(match[2]);
  return month >= 0 && day >= 1 && day <= 31;
}

export function EditTour({ tour, categories, connected, onAddCategory, onSave, onUpload, onInfo, mode = "edit" }) {
  const isNew = mode === "new";
  const [image, setImage] = useState(tour.image || "");
  const [showGallery, setShowGallery] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState(tour.title);
  const [location, setLocation] = useState(tour.location ?? "");
  const [category, setCategory] = useState(tour.category);
  const [summary, setSummary] = useState(tour.summary);
  const [description, setDescription] = useState(tour.description ?? "");
  const [highlights, setHighlights] = useState([...(tour.highlights ?? [])]);
  const [included, setIncluded] = useState([...(tour.included ?? [])]);
  const [departures, setDepartures] = useState(
    tour.departures.map((date, index) => ({ date, seats: String(tour.seats[index] ?? 0) }))
  );
  const [price, setPrice] = useState(String(tour.price));
  const [days, setDays] = useState(String(tour.days));
  const [group, setGroup] = useState(String(tour.group));
  const [published, setPublished] = useState(tour.published);
  const [errors, setErrors] = useState({});
  const initialRef = useRef({
    title: tour.title,
    location: tour.location ?? "",
    category: tour.category,
    summary: tour.summary,
    description: tour.description ?? "",
    highlights: [...(tour.highlights ?? [])],
    included: [...(tour.included ?? [])],
    departures: tour.departures.map((date, index) => ({ date, seats: String(tour.seats[index] ?? 0) })),
    price: String(tour.price),
    days: String(tour.days),
    group: String(tour.group),
    published: tour.published,
    image: tour.image || "",
  });

  const categoryLower = String(category || "").trim().toLowerCase();
  const hasCategory = categories.some((item) => String(item || "").trim().toLowerCase() === categoryLower);
  const categoryOptions = hasCategory ? categories : [category, ...categories];
  const current = { title, location, category, summary, description, highlights, included, departures, price, days, group, published, image };
  const dirty = JSON.stringify(initialRef.current) !== JSON.stringify(current);

  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const onClickCapture = (event) => {
      const link = event.target.closest ? event.target.closest('a[href^="#/"]') : null;
      if (!link) return;
      if (!window.confirm("You have unsaved changes. Leave this page without saving?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClickCapture, true);
    };
  }, [dirty]);

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  }

  function validate() {
    const next = {};
    if (title.trim().length < 2) next.title = "Enter a tour title (at least 2 characters).";
    const priceNumber = Number(String(price).replace(/[^0-9]/g, ""));
    if (!price.trim() || !Number.isFinite(priceNumber) || priceNumber <= 0) {
      next.price = "Enter a price greater than 0 (NPR).";
    }
    const daysNumber = Number(days);
    if (!Number.isInteger(daysNumber) || daysNumber < 1) next.days = "Days must be a whole number, 1 or more.";
    const groupNumber = Number(group);
    if (!Number.isInteger(groupNumber) || groupNumber < 1) {
      next.group = "Group size must be a whole number, 1 or more.";
    }
    const cleanDepartures = departures.filter((item) => item.date.trim() !== "");
    if (cleanDepartures.length === 0) {
      next.departures = "Add at least one departure date.";
    } else {
      const bad = cleanDepartures.find((item) => !isValidDepartureDate(item.date));
      if (bad) next.departures = `Check this departure date: \u201c${bad.date}\u201d. Use a format like Apr 10, 2027.`;
    }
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
    if (value && !window.confirm(`Remove this highlight?\n\n\u201c${value}\u201d`)) return;
    setHighlights((list) => list.filter((_, i) => i !== index));
    clearError("highlights");
  }

  function updateIncluded(index, value) {
    setIncluded((list) => list.map((item, i) => (i === index ? value : item)));
  }

  function removeIncluded(index) {
    const value = (included[index] || "").trim();
    if (value && !window.confirm(`Remove this included item?\n\n\u201c${value}\u201d`)) return;
    setIncluded((list) => list.filter((_, i) => i !== index));
  }

  function updateDeparture(index, field, value) {
    setDepartures((list) => list.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function removeDeparture(index) {
    const value = (departures[index]?.date || "").trim();
    if (value && !window.confirm(`Remove the departure on ${value}?`)) return;
    setDepartures((list) => list.filter((_, i) => i !== index));
    clearError("departures");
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
      const firstInvalid = document.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const cleanDepartures = departures.filter((item) => item.date.trim() !== "");
    const updated = {
      ...tour,
      image: image.trim() || undefined,
      title: title.trim(),
      location: location.trim(),
      category,
      summary: summary.trim(),
      description: description.trim(),
      highlights: highlights.map((item) => item.trim()).filter(Boolean),
      included: included.map((item) => item.trim()).filter(Boolean),
      departures: cleanDepartures.map((item) => item.date.trim()),
      seats: cleanDepartures.map((item) => Math.max(0, parseInt(item.seats, 10) || 0)),
      price: Math.max(0, parseInt(String(price).replace(/[^0-9]/g, ""), 10) || 0),
      days: Math.max(1, parseInt(days, 10) || 1),
      group: Math.max(1, parseInt(group, 10) || 1),
      published,
    };
    onSave(updated);
  }

  return (
    <>
      <PageHeader
        title={isNew ? "New tour" : "Edit tour"}
        subtitle={
          isNew
            ? "Create a new tour package · shown on the home page when published"
            : `${tour.title} · ${tour.category} · ${tour.published ? "Published" : "Draft"}`
        }
      >
        <Button variant="secondary" asChild>
          <a href={isNew ? "#/overview" : `#/tours/${tour.id}`}>
            <ArrowLeft />
            Cancel
          </a>
        </Button>
        <Button onClick={handleSave}>
          <Check />
          {isNew ? "Create tour" : "Save changes"}
        </Button>
      </PageHeader>

      <main className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-10 lg:flex-row lg:items-start lg:px-8">
        {/* Left column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <CardTitle>Cover image</CardTitle>
              <p className="text-[13px] text-muted-foreground">
                Shown on the tour card and tour page. Use a landscape photo.
              </p>
            </div>
            {image ? (
              <img
                src={image}
                alt="Tour cover preview"
                className="aspect-[16/10] w-full rounded-lg border border-border object-cover"
              />
            ) : (
              <div className="grid aspect-[16/10] w-full place-items-center rounded-lg border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
                Default image for this category will be used.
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
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Label htmlFor="tour-title">Tour title</Label>
                <Input
                  id="tour-title"
                  value={title}
                  aria-invalid={errors.title ? "true" : undefined}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    clearError("title");
                  }}
                />
                {errors.title ? (
                  <p role="alert" className="text-[13px] font-medium text-danger">
                    {errors.title}
                  </p>
                ) : null}
              </div>
              <div className="flex w-full flex-col gap-1.5 sm:w-[220px] sm:shrink-0">
                <Label htmlFor="tour-category">Category</Label>
                <Input
                  id="tour-category"
                  list="tour-category-options"
                  value={category}
                  aria-label="Category"
                  aria-invalid={errors.category ? "true" : undefined}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    clearError("category");
                  }}
                  placeholder="Pick or type a new category"
                />
                <datalist id="tour-category-options">
                  {categoryOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!category.trim() || categories.some((item) => String(item || "").trim().toLowerCase() === category.trim().toLowerCase())}
                    onClick={() => onAddCategory && onAddCategory(category.trim())}
                  >
                    <Plus />
                    Save as option
                  </Button>
                </div>
                {errors.category ? (
                  <p role="alert" className="text-[13px] font-medium text-danger">
                    {errors.category}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tour-location">Location</Label>
              <Input
                id="tour-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Pokhara, Gandaki"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tour-summary">Short description</Label>
              <Input id="tour-summary" value={summary} onChange={(event) => setSummary(event.target.value)} />
              <p className="text-xs text-muted-foreground">Shown on the tour card and in search results.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tour-description">Long description</Label>
              <textarea
                id="tour-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={4}
                placeholder="Tell travellers more about this tour…"
                className="flex min-h-[110px] w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
              />
              <p className="text-xs text-muted-foreground">Shown as the main text on the tour page.</p>
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <CardTitle>Highlights</CardTitle>
              <p className="text-[13px] text-muted-foreground">Shown as a checklist on the tour page.</p>
            </div>
            <div className="flex flex-col gap-3">
              {highlights.map((highlight, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 shrink-0 text-success" />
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

          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <CardTitle>What’s included</CardTitle>
              <p className="text-[13px] text-muted-foreground">
                Shown as a list on the tour page. For example: hotel, transport, guide, meals.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {included.map((item, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <Check className="size-4 shrink-0 text-primary" />
                  <Input
                    value={item}
                    onChange={(event) => updateIncluded(index, event.target.value)}
                    aria-label={`Included item ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    onClick={() => removeIncluded(index)}
                    aria-label={`Remove included item ${index + 1}`}
                  >
                    <X />
                  </Button>
                </div>
              ))}
              {!included.length ? (
                <p className="text-sm text-muted-foreground">
                  No included items yet. Add one below.
                </p>
              ) : null}
            </div>
            <div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIncluded((list) => [...list, ""])}
              >
                <Plus />
                Add included item
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <CardTitle>Departures</CardTitle>
              <p className="text-[13px] text-muted-foreground">
                {departures.length} scheduled departures · seats are sample data
              </p>
            </div>
            <div className="grid grid-cols-[1fr_140px_32px] items-center gap-3">
              <span className={CAPTION}>Date</span>
              <span className={CAPTION}>Seats open</span>
              <span />
            </div>
            <div className="flex flex-col gap-3">
              {departures.map((departure, index) => (
                <div key={index} className="grid grid-cols-[1fr_140px_32px] items-center gap-3">
                  <Input
                    value={departure.date}
                    onChange={(event) => updateDeparture(index, "date", event.target.value)}
                    placeholder="e.g. Apr 10, 2027"
                    aria-label={`Departure ${index + 1} date`}
                  />
                  <Input
                    value={departure.seats}
                    onChange={(event) => updateDeparture(index, "seats", event.target.value)}
                    inputMode="numeric"
                    aria-label={`Departure ${index + 1} seats open`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => removeDeparture(index)}
                    aria-label={`Remove departure ${index + 1}`}
                  >
                    <X />
                  </Button>
                </div>
              ))}
              {!departures.length ? (
                <p className="text-sm text-muted-foreground">No departures yet. Add one below.</p>
              ) : null}
            </div>
            {errors.departures ? (
              <p role="alert" className="text-[13px] font-medium text-danger">
                {errors.departures}
              </p>
            ) : null}
            <div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDepartures((list) => [...list, { date: "", seats: "10" }]);
                  clearError("departures");
                }}
              >
                <Plus />
                Add departure
              </Button>
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="flex w-full flex-col gap-6 lg:w-[360px] lg:shrink-0">
          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Pricing &amp; capacity</CardTitle>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tour-price">Price per person (NPR)</Label>
              <Input
                id="tour-price"
                value={price}
                aria-invalid={errors.price ? "true" : undefined}
                onChange={(event) => {
                  setPrice(event.target.value);
                  clearError("price");
                }}
                inputMode="numeric"
              />
              {errors.price ? (
                <p role="alert" className="text-[13px] font-medium text-danger">
                  {errors.price}
                </p>
              ) : null}
            </div>
            <div className="flex items-start gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Label htmlFor="tour-days">Days</Label>
                <Input
                  id="tour-days"
                  value={days}
                  aria-invalid={errors.days ? "true" : undefined}
                  onChange={(event) => {
                    setDays(event.target.value);
                    clearError("days");
                  }}
                  inputMode="numeric"
                />
                {errors.days ? (
                  <p role="alert" className="text-[13px] font-medium text-danger">
                    {errors.days}
                  </p>
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Label htmlFor="tour-group">Group size</Label>
                <Input
                  id="tour-group"
                  value={group}
                  aria-invalid={errors.group ? "true" : undefined}
                  onChange={(event) => {
                    setGroup(event.target.value);
                    clearError("group");
                  }}
                  inputMode="numeric"
                />
                {errors.group ? (
                  <p role="alert" className="text-[13px] font-medium text-danger">
                    {errors.group}
                  </p>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <CardTitle>Published status</CardTitle>
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="tour-published" className="text-sm font-semibold">
                  {published ? "Published" : "Draft"}
                </Label>
                <p className="text-xs text-muted-foreground">
                  {published ? "Visible on the public website." : "Hidden from the public website."}
                </p>
              </div>
              <Switch
                id="tour-published"
                checked={published}
                onCheckedChange={(next) => {
                  const name = title.trim() || "this tour";
                  const question = next
                    ? `Publish \u201c${name}\u201d? It will show on the public website.`
                    : `Unpublish \u201c${name}\u201d? It will be hidden from the public website.`;
                  if (window.confirm(question)) setPublished(next);
                }}
                aria-label="Published status"
              />
            </div>
          </Card>

          <p className="text-[13px] text-muted-foreground">
            {connected
              ? isNew
                ? "The new tour saves to SQL Server and shows on the home page."
                : "Changes save to SQL Server and show on the home page."
              : "Backend not reachable — changes stay in this tab only."}
          </p>
        </div>
      </main>
    </>
  );
}
