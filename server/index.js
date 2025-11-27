import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 4000;
const WEATHER_API_KEY = process.env.WEATHERAPI_KEY;
const WEATHER_API_BASE = "https://api.weatherapi.com/v1/current.json";

if (!WEATHER_API_KEY) {
  console.warn("Missing WEATHERAPI_KEY. Set it in .env to enable weather lookups.");
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/weather", async (req, res) => {
  const city = req.query.city?.trim();
  if (!city) {
    return res.status(400).json({ error: "city is required" });
  }
  if (!WEATHER_API_KEY) {
    return res.status(500).json({ error: "Weather API key not configured" });
  }

  try {
    const url = `${WEATHER_API_BASE}?key=${encodeURIComponent(
      WEATHER_API_KEY
    )}&q=${encodeURIComponent(city)}`;
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      console.error("WeatherAPI error", response.status, text);
      return res.status(response.status).json({ error: "Failed to fetch weather" });
    }
    const data = await response.json();
    const payload = {
      location: data.location?.name ?? city,
      region: data.location?.region ?? "",
      country: data.location?.country ?? "",
      localtime: data.location?.localtime ?? "",
      condition: data.current?.condition?.text ?? "Unknown",
      icon: data.current?.condition?.icon ?? "",
      temp_c: data.current?.temp_c,
      temp_f: data.current?.temp_f,
      humidity: data.current?.humidity,
      wind_kph: data.current?.wind_kph,
      feelslike_c: data.current?.feelslike_c,
      feelslike_f: data.current?.feelslike_f,
    };
    res.json(payload);
  } catch (err) {
    console.error("Weather fetch failed", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
