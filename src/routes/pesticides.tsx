import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  Search,
  Mic,
  MicOff,
  FlaskConical,
  Leaf,
  ShieldAlert,
  Clock,
  Droplets,
  Minus,
  Plus,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAgri } from "@/components/agri/app-context";
import { createVoiceRecognizer } from "@/components/agri/voice-helpers";
import { getDistrictById, pageHead } from "@/lib/agri-shared";
import { getUiCopy } from "@/lib/i18n";
import {
  getPesticideImageUri,
  matchPesticides,
  pesticideCatalog,
  type PesticideProduct,
} from "@/lib/pesticides-catalog";
import { toast } from "sonner";

const searchSchema = z.object({
  product: z.string().max(80).catch(""),
  q: z.string().max(200).catch(""),
});

export const Route = createFileRoute("/pesticides")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Crop Protection & Pesticides",
      "Search or speak crop problems to find approved bio and chemical pesticides with exact dosages and safe waiting periods.",
    ),
  component: PesticidesPage,
});

function PesticidesPage() {
  const { product: productParam, q: queryParam } = Route.useSearch();
  const { language, profile } = useAgri();
  const copy = getUiCopy(language);
  const district = getDistrictById(profile.districtId);

  const [searchQuery, setSearchQuery] = useState(queryParam || "");
  const [listening, setListening] = useState(false);
  const [selected, setSelected] = useState<PesticideProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderId: string;
    total: number;
    productName: string;
    qty: number;
  } | null>(null);

  const recognizerRef = useRef<ReturnType<typeof createVoiceRecognizer>>(null);

  useEffect(() => {
    if (productParam) {
      const found = pesticideCatalog.find((p) => p.id === productParam);
      if (found) {
        setSelected(found);
        setQuantity(1);
        setOrderSuccess(null);
      }
    }
  }, [productParam]);

  useEffect(() => {
    if (queryParam) setSearchQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    return () => {
      recognizerRef.current?.stop();
    };
  }, []);

  const displayedProducts = useMemo(() => {
    if (!searchQuery.trim()) return pesticideCatalog;
    return matchPesticides(searchQuery, 3);
  }, [searchQuery]);

  const isFiltered = searchQuery.trim().length > 0;

  function toggleVoiceSearch() {
    if (listening) {
      recognizerRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = createVoiceRecognizer(language, {
      onTranscript: (transcript) => setSearchQuery(transcript),
      onError: (msg) => {
        setListening(false);
        toast.error(msg);
      },
      onEnd: () => setListening(false),
    });
    if (!rec) {
      toast.error("Voice search is supported in Chrome or Edge browsers.");
      return;
    }
    recognizerRef.current = rec;
    if (rec.start()) setListening(true);
  }

  function openProductModal(item: PesticideProduct) {
    setSelected(item);
    setQuantity(1);
    setOrderSuccess(null);
  }

  function handlePlaceOrder() {
    if (!selected) return;
    const orderId = `JK-${Math.floor(100000 + Math.random() * 900000)}`;
    const total = selected.priceInr * quantity;
    setOrderSuccess({
      orderId,
      total,
      productName: selected.name,
      qty: quantity,
    });
    toast.success(`${copy.orderConfirmedTitle} (${orderId})`);
  }

  return (
    <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 pb-12 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground flex items-center gap-2.5">
          <FlaskConical className="size-7 text-primary shrink-0" />
          {copy.pesticidesTitle}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">{copy.pesticidesSubtitle}</p>
      </div>

      {/* Top Search + Voice AI Bar */}
      <section aria-label="Search pesticides" className="space-y-2.5">
        <div className="flex items-center rounded-2xl border-2 border-primary/35 bg-card shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 p-1.5">
          <Search className="size-5 text-muted-foreground ml-3 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={listening ? copy.listening : copy.pesticidesSearchPlaceholder}
            aria-label={copy.pesticidesSearchPlaceholder}
            className="flex-1 min-w-0 bg-transparent px-3 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {isFiltered && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="mr-1 text-xs"
            >
              <RotateCcw className="size-3.5 mr-1" />
              {copy.showAllProducts}
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant={listening ? "destructive" : "secondary"}
            onClick={toggleVoiceSearch}
            aria-label={listening ? copy.stopListening : copy.tapMicToSpeak}
            className={`h-11 w-11 rounded-xl shrink-0 mr-1 ${
              listening ? "animate-pulse" : "text-primary"
            }`}
          >
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </Button>
        </div>

        {/* Quick crop filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            "Rice leaf blast",
            "Tomato blight",
            "Cotton whitefly",
            "Maize armyworm",
            "Groundnut tikka",
            "Organic",
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setSearchQuery(chip)}
              className={`text-xs sm:text-sm rounded-full px-3.5 py-1.5 border transition-colors cursor-pointer ${
                searchQuery.toLowerCase() === chip.toLowerCase()
                  ? "bg-primary text-primary-foreground border-primary font-semibold"
                  : "bg-card border-border text-foreground hover:border-primary/50"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {isFiltered && (
          <div className="flex items-center justify-between text-xs sm:text-sm text-primary font-semibold px-1">
            <span>
              {copy.showingTopMatches} ({displayedProducts.length})
            </span>
          </div>
        )}
      </section>

      {/* 3-Column Responsive Pesticide Product Grid */}
      <section aria-label="Pesticide product catalog">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedProducts.map((item) => {
            const isBio = item.type === "Bio/Organic";
            return (
              <Card
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openProductModal(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProductModal(item);
                  }
                }}
                className="group cursor-pointer border-border bg-card hover:border-primary hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                <div className="relative bg-[#f4f7f2] p-4 flex items-center justify-center border-b border-border">
                  <img
                    src={getPesticideImageUri(item)}
                    alt={item.name}
                    className="h-40 w-full object-contain group-hover:scale-105 transition-transform"
                  />
                  <Badge
                    className={`absolute top-3 right-3 text-xs font-bold ${
                      isBio
                        ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                        : "bg-amber-100 text-amber-900 border border-amber-300"
                    }`}
                  >
                    {isBio ? (
                      <Leaf className="size-3 mr-1" />
                    ) : (
                      <FlaskConical className="size-3 mr-1" />
                    )}
                    {isBio ? copy.bioBadge : copy.chemicalBadge}
                  </Badge>
                </div>

                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h2 className="text-base sm:text-lg font-extrabold text-foreground leading-snug">
                      {item.name}
                    </h2>
                    <p className="text-xs font-semibold text-primary">
                      {copy.targetCropLabel}: {item.crops.join(", ")}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                      {item.targetDisease}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <div>
                      <span className="text-lg font-extrabold text-foreground">
                        ₹{item.priceInr}
                      </span>
                      <span className="text-xs text-muted-foreground ml-1.5">
                        / {item.packSize}
                      </span>
                    </div>
                    <Button size="sm" className="rounded-xl font-bold px-4 h-10">
                      {copy.viewAndBuy}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Product Detail View Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl">
          {selected && (
            <div>
              {/* Large Product Image at the Top */}
              <div className="bg-[#f4f7f2] p-6 flex flex-col items-center justify-center border-b border-border relative">
                <img
                  src={getPesticideImageUri(selected)}
                  alt={selected.name}
                  className="h-52 w-full object-contain"
                />
                <Badge
                  className={`mt-2 font-bold ${
                    selected.type === "Bio/Organic"
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {selected.type === "Bio/Organic" ? copy.bioBadge : copy.chemicalBadge} ·{" "}
                  {selected.packSize}
                </Badge>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <DialogHeader className="text-left space-y-1">
                  <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                    {selected.name}
                  </DialogTitle>
                  <DialogDescription className="text-sm font-medium text-primary">
                    {selected.brandLine} · {copy.targetCropLabel}: {selected.crops.join(", ")}
                  </DialogDescription>
                </DialogHeader>

                {orderSuccess ? (
                  <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 text-center space-y-3">
                    <CheckCircle2 className="size-12 text-emerald-700 mx-auto" />
                    <h3 className="text-xl font-extrabold text-emerald-950">
                      {copy.orderConfirmedTitle}
                    </h3>
                    <p className="text-sm text-emerald-900">{copy.orderConfirmedDesc}</p>
                    <div className="rounded-xl bg-white p-3 text-sm text-left space-y-1 border border-emerald-200">
                      <p>
                        <strong>Order ID:</strong> {orderSuccess.orderId}
                      </p>
                      <p>
                        <strong>Item:</strong> {orderSuccess.productName} × {orderSuccess.qty}
                      </p>
                      <p>
                        <strong>Total Payable:</strong> ₹{orderSuccess.total}
                      </p>
                      <p>
                        <strong>Delivery Region:</strong>{" "}
                        {profile.village ? `${profile.village}, ` : ""}
                        {district.name} ({district.state})
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className="w-full h-12 rounded-xl font-bold"
                      onClick={() => setSelected(null)}
                    >
                      {copy.placeAnotherOrder}
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 text-sm">
                      <div className="rounded-xl bg-muted/60 p-3.5 space-y-1">
                        <p className="text-xs font-bold uppercase text-muted-foreground">
                          {copy.activeIngredientLabel} & {copy.targetDiseaseLabel}
                        </p>
                        <p className="font-bold text-foreground">{selected.activeIngredient}</p>
                        <p className="text-muted-foreground">{selected.targetDisease}</p>
                      </div>

                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1">
                        <p className="text-xs font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                          <Droplets className="size-4" />
                          {copy.dosageLabel}
                        </p>
                        <p className="font-extrabold text-emerald-950 text-base">
                          {selected.dosage}
                        </p>
                        <p className="text-emerald-900 leading-relaxed">
                          {selected.mixingInstructions}
                        </p>
                      </div>

                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
                        <p className="text-xs font-bold uppercase text-amber-900 flex items-center gap-1.5">
                          <ShieldAlert className="size-4" />
                          {copy.safetyLabel}
                        </p>
                        <p className="text-amber-950 leading-relaxed">
                          {selected.safetyPrecautions}
                        </p>
                        <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5 pt-1">
                          <Clock className="size-3.5" />
                          {copy.waitingPeriodLabel}: {selected.waitingPeriod}
                        </p>
                      </div>
                    </div>

                    {/* Quantity Selector + Buy Now */}
                    <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <div className="flex items-center justify-between sm:justify-start gap-3">
                        <span className="text-sm font-bold text-foreground">
                          {copy.quantityLabel}:
                        </span>
                        <div className="inline-flex items-center rounded-xl border border-border bg-background">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Decrease quantity"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            className="h-11 w-11"
                          >
                            <Minus className="size-4" />
                          </Button>
                          <span className="w-10 text-center font-extrabold text-base">
                            {quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Increase quantity"
                            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                            className="h-11 w-11"
                          >
                            <Plus className="size-4" />
                          </Button>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="lg"
                        onClick={handlePlaceOrder}
                        className="h-12 px-6 rounded-xl font-extrabold text-base gap-2 flex-1 sm:flex-initial"
                      >
                        <ShoppingBag className="size-5" />
                        {copy.buyNow} · ₹{selected.priceInr * quantity}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
