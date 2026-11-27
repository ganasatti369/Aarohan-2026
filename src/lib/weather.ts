import { getDistrictById } from "./agri-shared";

export type WeatherSoilSnapshot = {
  districtName: string;
  temperatureC: number;
  maxTempC: number;
  minTempC: number;
  humidityPercent: number;
  rainProbabilityMax7d: number;
  rainAlert: boolean;
  soilMoisturePercent: number;
  soilMoistureStatus: "dry" | "optimal" | "wet";
  weatherLabel: string;
  isLive: boolean;
};

function weatherCodeToText(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Misty / Foggy";
  if (code <= 67) return "Light to moderate rain";
  if (code <= 82) return "Rain showers";
  return "Thunderstorm risk";
}

function classifySoilMoisture(percent: number): "dry" | "optimal" | "wet" {
  if (percent < 20) return "dry";
  if (percent <= 36) return "optimal";
  return "wet";
}

export async function fetchDistrictWeatherAndSoil(
  districtId: string,
): Promise<WeatherSoilSnapshot> {
  const district = getDistrictById(districtId);
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code` +
    `&hourly=soil_moisture_0_to_7cm,temperature_2m,precipitation_probability` +
    `&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Open-Meteo HTTP ${response.status}`);
    const data = (await response.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
      };
      hourly?: {
        soil_moisture_0_to_7cm?: Array<number | null>;
        precipitation_probability?: Array<number | null>;
      };
      daily?: {
        precipitation_probability_max?: Array<number | null>;
        temperature_2m_max?: Array<number | null>;
        temperature_2m_min?: Array<number | null>;
      };
    };

    const temp = Math.round(data.current?.temperature_2m ?? 29);
    const humidity = Math.round(data.current?.relative_humidity_2m ?? 64);
    const code = data.current?.weather_code ?? 1;

    const soilValues = (data.hourly?.soil_moisture_0_to_7cm ?? []).filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v),
    );
    const rawSoil = soilValues[0] ?? 0.27;
    const soilPercent = Math.max(5, Math.min(60, Math.round(rawSoil * 100)));

    const rainMaxArr = (data.daily?.precipitation_probability_max ?? []).filter(
      (v): v is number => typeof v === "number",
    );
    const rainMax = rainMaxArr.length ? Math.max(...rainMaxArr) : 25;

    const maxTemp = Math.round(data.daily?.temperature_2m_max?.[0] ?? temp + 3);
    const minTemp = Math.round(data.daily?.temperature_2m_min?.[0] ?? temp - 6);

    return {
      districtName: district.name,
      temperatureC: temp,
      maxTempC: maxTemp,
      minTempC: minTemp,
      humidityPercent: humidity,
      rainProbabilityMax7d: Math.round(rainMax),
      rainAlert: rainMax >= 50,
      soilMoisturePercent: soilPercent,
      soilMoistureStatus: classifySoilMoisture(soilPercent),
      weatherLabel: weatherCodeToText(code),
      isLive: true,
    };
  } catch {
    return {
      districtName: district.name,
      temperatureC: 30,
      maxTempC: 33,
      minTempC: 23,
      humidityPercent: 62,
      rainProbabilityMax7d: 30,
      rainAlert: false,
      soilMoisturePercent: 27,
      soilMoistureStatus: "optimal",
      weatherLabel: "Partly cloudy (Regional estimate)",
      isLive: false,
    };
  }
}
