import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import {
  UserCircle2,
  MapPin,
  Sprout,
  Droplets,
  Globe2,
  Check,
  ArrowRight,
  Layers,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAgri } from "@/components/agri/app-context";
import {
  apTelanganaDistricts,
  cropOptions,
  getDistrictById,
  irrigationTypes,
  isFarmProfileComplete,
  pageHead,
  primaryLanguages,
  soilTypes,
  type FarmProfile,
  type IrrigationType,
  type Language,
  type SoilType,
} from "@/lib/agri-shared";
import { getUiCopy } from "@/lib/i18n";
import { toast } from "sonner";

const profileSearchSchema = z.object({
  from: z.string().max(30).optional(),
});

export const Route = createFileRoute("/profile")({
  validateSearch: profileSearchSchema,
  head: () =>
    pageHead(
      "My Farm Profile",
      "Personalize Jay Kisan weather, soil moisture estimates, crop prices, and preferred language for your village and district.",
    ),
  component: ProfilePage,
});

function ProfilePage() {
  const { from } = Route.useSearch();
  const { profile, isProfileComplete, saveProfile, language } = useAgri();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<FarmProfile>(profile);
  const copy = getUiCopy(draft.language || language);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const district = getDistrictById(draft.districtId);

  function saveAndUnlock(): boolean {
    if (!isFarmProfileComplete(draft)) {
      toast.error(copy.profileValidationError);
      return false;
    }
    const normalized: FarmProfile = {
      ...draft,
      farmerName: draft.farmerName.trim(),
      village: draft.village.trim(),
    };
    saveProfile(normalized);
    toast.success(getUiCopy(normalized.language).profileSavedToast);
    return true;
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!saveAndUnlock()) return;
    void navigate({ to: "/dashboard" });
  }

  return (
    <main className="max-w-3xl mx-auto px-3 sm:px-6 pt-5 pb-12 space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground flex items-center gap-2.5">
          <UserCircle2 className="size-7 text-primary shrink-0" />
          {copy.profileTitle}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">{copy.profileSubtitle}</p>
      </div>

      {(from === "scan" || !isProfileComplete) && (
        <div
          role="status"
          className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-semibold text-amber-950 flex items-start gap-2.5"
        >
          <Lock className="size-5 text-amber-700 shrink-0 mt-0.5" />
          <span>{copy.profileRequiredBanner}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Farmer Identity & Language */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Globe2 className="size-5 text-primary" />
              {copy.farmerNameLabel} & {copy.preferredLanguageLabel}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="farmer-name" className="text-sm font-bold">
                {copy.farmerNameLabel} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="farmer-name"
                required
                value={draft.farmerName}
                onChange={(e) => setDraft({ ...draft, farmerName: e.target.value })}
                placeholder={copy.farmerNamePlaceholder}
                className="h-12 text-base rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-bold">{copy.preferredLanguageLabel}</Label>
              <div className="grid grid-cols-3 gap-2.5">
                {primaryLanguages.map((lang) => {
                  const active = draft.language === lang;
                  const label = lang === "Telugu" ? "తెలుగు" : lang === "Hindi" ? "हिंदी" : "English";
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setDraft({ ...draft, language: lang as Language })}
                      className={`h-12 rounded-xl border-2 font-bold text-sm sm:text-base transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-secondary text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/40"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* District & Village */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <MapPin className="size-5 text-primary" />
              {copy.districtLabel}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="district-select" className="text-sm font-bold">
                {copy.districtLabel}
              </Label>
              <select
                id="district-select"
                value={draft.districtId}
                onChange={(e) => setDraft({ ...draft, districtId: e.target.value })}
                className="w-full h-12 rounded-xl border border-border bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <optgroup label="Andhra Pradesh">
                  {apTelanganaDistricts
                    .filter((d) => d.state === "Andhra Pradesh")
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Telangana">
                  {apTelanganaDistricts
                    .filter((d) => d.state === "Telangana")
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </optgroup>
              </select>
              <p className="text-xs text-muted-foreground">
                GPS: {district.lat.toFixed(2)}°N, {district.lon.toFixed(2)}°E ({district.state})
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="village-input" className="text-sm font-bold">
                {copy.villageLabel} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="village-input"
                required
                value={draft.village}
                onChange={(e) => setDraft({ ...draft, village: e.target.value })}
                placeholder={copy.villagePlaceholder}
                className="h-12 text-base rounded-xl"
              />
            </div>
          </CardContent>
        </Card>

        {/* Soil, Irrigation & Crops */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Sprout className="size-5 text-primary" />
              {copy.soilTypeLabel}, {copy.irrigationTypeLabel} & {copy.currentCropLabel}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-bold flex items-center gap-1.5">
                <Layers className="size-4 text-primary" />
                {copy.soilTypeLabel}
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {soilTypes.map((soil) => {
                  const active = draft.soilType === soil;
                  return (
                    <button
                      key={soil}
                      type="button"
                      onClick={() => setDraft({ ...draft, soilType: soil as SoilType })}
                      className={`h-12 rounded-xl border-2 font-semibold text-sm transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-secondary text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/40"
                      }`}
                    >
                      {soil}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-bold flex items-center gap-1.5">
                <Droplets className="size-4 text-sky-600" />
                {copy.irrigationTypeLabel}
              </Label>
              <div className="grid grid-cols-3 gap-2.5">
                {irrigationTypes.map((irr) => {
                  const active = draft.irrigationType === irr;
                  return (
                    <button
                      key={irr}
                      type="button"
                      onClick={() => setDraft({ ...draft, irrigationType: irr as IrrigationType })}
                      className={`h-12 rounded-xl border-2 font-semibold text-sm transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-secondary text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/40"
                      }`}
                    >
                      {irr}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="current-crop" className="text-sm font-bold">
                  {copy.currentCropLabel}
                </Label>
                <select
                  id="current-crop"
                  value={draft.currentCrop}
                  onChange={(e) => setDraft({ ...draft, currentCrop: e.target.value })}
                  className="w-full h-12 rounded-xl border border-border bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {cropOptions.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="previous-crop" className="text-sm font-bold">
                  {copy.previousCropLabel}
                </Label>
                <select
                  id="previous-crop"
                  value={draft.previousCrop}
                  onChange={(e) => setDraft({ ...draft, previousCrop: e.target.value })}
                  className="w-full h-12 rounded-xl border border-border bg-background px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {cropOptions.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="submit"
            size="lg"
            className="h-13 rounded-xl font-extrabold text-base flex-1"
          >
            <Check className="size-5 mr-2" />
            {copy.saveProfile}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={() => {
              if (!saveAndUnlock()) return;
              void navigate({ to: "/dashboard" });
            }}
            className="h-13 rounded-xl font-bold text-base"
          >
            {copy.navDashboard}
            <ArrowRight className="size-5 ml-2" />
          </Button>
        </div>
      </form>
    </main>
  );
}
