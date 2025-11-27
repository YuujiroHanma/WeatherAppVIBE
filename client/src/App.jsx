import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "";

const presets = [
  "New York",
  "London",
  "Tokyo",
  "Sydney",
  "Berlin",
  "Cape Town",
  "Toronto",
  "Mexico City",
];

function formatTemp(value, unit) {
  if (value === undefined || value === null || Number.isNaN(value)) return "–";
  return `${Math.round(value)}°${unit}`;
}

function App() {
  const [city, setCity] = useState("New York");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C"); // C or F

  const temps = useMemo(() => {
    if (!data) return { temp: "–", feels: "–" };
    return {
      temp: unit === "C" ? formatTemp(data.temp_c, "C") : formatTemp(data.temp_f, "F"),
      feels:
        unit === "C" ? formatTemp(data.feelslike_c, "C") : formatTemp(data.feelslike_f, "F"),
    };
  }, [data, unit]);

  const fetchWeather = async (targetCity) => {
    if (!targetCity) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/weather?city=${encodeURIComponent(targetCity)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to fetch weather");
      }
      const json = await res.json();
      setData(json);
      setCity(targetCity);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-fog to-white text-ink flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid gap-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-label text-accent font-semibold">Gentle Weather</p>
            <h1 className="text-hero font-semibold text-ink drop-shadow-sm">
              Check the weather clearly
            </h1>
            <p className="text-lg text-neutral-600 max-w-2xl">
              Large text, strong contrast, and simple controls for comfortable reading.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-label">Units</span>
            <div className="inline-flex rounded-full bg-ink/5 p-1 shadow-inner">
              {["C", "F"].map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`px-4 py-2 text-big rounded-full transition ${
                    unit === u ? "bg-accent text-white shadow" : "text-ink"
                  }`}
                  aria-pressed={unit === u}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2 bg-panel rounded-3xl shadow-panel p-6 border border-ink/5">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <label className="flex-1">
                <span className="block text-label text-ink mb-2">Search a city</span>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="flex-1 text-big px-4 py-3 rounded-2xl border-2 border-ink/10 focus:border-accent focus:outline-none bg-white"
                    placeholder="Enter city name"
                    aria-label="City"
                  />
                  <button
                    onClick={() => fetchWeather(city)}
                    className="text-big font-semibold px-6 py-3 rounded-2xl bg-accent text-white shadow hover:bg-accentDark focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                    disabled={loading || !city.trim()}
                  >
                    {loading ? "Loading..." : "Get Weather"}
                  </button>
                </div>
              </label>
            </div>

            {error && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-big px-4 py-3">
                {error}
                <button
                  className="ml-4 underline font-semibold"
                  onClick={() => fetchWeather(city)}
                >
                  Retry
                </button>
              </div>
            )}

            {data && !error && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl bg-ink text-white p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-label text-white/80">Current</p>
                      <p className="text-4xl font-semibold">{temps.temp}</p>
                      <p className="text-xl text-white/80">Feels like {temps.feels}</p>
                    </div>
                    {data.icon ? (
                      <img src={data.icon} alt={data.condition} className="h-20 w-20" />
                    ) : null}
                  </div>
                  <div>
                    <p className="text-big font-semibold">{data.location}</p>
                    <p className="text-lg text-white/80">
                      {[data.region, data.country].filter(Boolean).join(", ")}
                    </p>
                    <p className="text-lg text-white/70">{data.condition}</p>
                    <p className="text-lg text-white/60 mt-1">Local time: {data.localtime}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <InfoCard label="Humidity" value={`${data.humidity ?? "–"}%`} />
                  <InfoCard label="Wind" value={`${Math.round(data.wind_kph ?? 0)} km/h`} />
                  <InfoCard label="Feels like" value={temps.feels} />
                  <InfoCard label="Temp" value={temps.temp} />
                </div>
              </div>
            )}
          </section>

          <aside className="bg-panel rounded-3xl shadow-panel p-6 border border-ink/5">
            <p className="text-label text-ink mb-3">Quick cities</p>
            <div className="grid grid-cols-2 gap-3">
              {presets.map((preset) => (
                <button
                  key={preset}
                  onClick={() => fetchWeather(preset)}
                  className="text-big font-semibold px-4 py-3 rounded-2xl border-2 border-ink/10 hover:border-accent bg-white text-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                >
                  {preset}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-white border-2 border-ink/5 px-4 py-5">
      <p className="text-label text-neutral-600">{label}</p>
      <p className="text-3xl font-semibold text-ink mt-2">{value}</p>
    </div>
  );
}

export default App;
