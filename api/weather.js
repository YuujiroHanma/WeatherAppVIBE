module.exports = async function handler(req, res) {
  const WEATHER_API_KEY = process.env.WEATHERAPI_KEY;
  if (!WEATHER_API_KEY) {
    return res.status(500).json({ error: "Weather API key not configured" });
  }

  const city = (req.query.city || "").trim();
  if (!city) {
    return res.status(400).json({ error: "city is required" });
  }

  const WEATHER_API_BASE = "https://api.weatherapi.com/v1/current.json";
  try {
    const url = `${WEATHER_API_BASE}?key=${encodeURIComponent(WEATHER_API_KEY)}&q=${encodeURIComponent(
      city
    )}`;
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
    res.status(200).json(payload);
  } catch (err) {
    console.error("Weather fetch failed", err);
    res.status(500).json({ error: "Server error" });
  }
};
