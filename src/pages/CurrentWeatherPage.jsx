import { useState } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getCurrentWeather } from '../services/weatherApi';
import GlassCard from '../components/UI/GlassCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorState from '../components/UI/ErrorState';

const unitOptions = [
    { value: 'm', label: '°C (Metric)' },
    { value: 'f', label: '°F (Imperial)' },
    { value: 's', label: 'K (Scientific)' },
];

function StatCard({ label, value, unit, icon, bar }) {
    return (
        <GlassCard className="stat-card">
            <div className="stat-label"><span>{icon}</span>{label}</div>
            <div className="stat-value">{value ?? '—'}<span className="stat-unit"> {unit}</span></div>
            {bar != null && (
                <div className="stat-bar-bg">
                    <div className="stat-bar-fill" style={{ width: `${Math.min(bar, 100)}%` }} />
                </div>
            )}
        </GlassCard>
    );
}

export default function CurrentWeatherPage() {
    const [query, setQuery] = useState('');
    const [units, setUnits] = useState('m');
    const { data, loading, error, fetch } = useWeather(getCurrentWeather);

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) fetch({ query: query.trim(), units });
    };

    const w = data?.current;
    const loc = data?.location;
    const unitLabel = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';

    return (
        <div>
            <div className="page-header">
                <div className="page-header-icon">🌤</div>
                <div>
                    <div className="page-header-title">Current Weather</div>
                    <div className="page-header-sub">Real-time conditions for any location</div>
                </div>
            </div>

            <div className="search-section">
                <form className="search-bar-wrapper" onSubmit={handleSearch}>
                    <div className="search-input-group">
                        <span className="search-icon">🔍</span>
                        <input
                            className="search-input"
                            type="text"
                            placeholder="City, zip code, or coordinates…"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        <label className="filter-label">
                            Units
                            <select className="filter-select" value={units} onChange={e => setUnits(e.target.value)}>
                                {unitOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                    </div>
                    <button className="search-btn" type="submit" disabled={loading}>
                        {loading ? <LoadingSpinner small /> : '⚡'} Search
                    </button>
                </form>
            </div>

            {loading && <LoadingSpinner />}
            {error && <ErrorState error={error} />}

            {!loading && !error && !data && (
                <div className="empty-state">
                    <div className="empty-icon">🌍</div>
                    <div className="empty-title">Search for a location</div>
                    <div className="empty-desc">Enter a city name, zip code, or GPS coordinates to see live weather data.</div>
                </div>
            )}

            {!loading && !error && data && w && (
                <>
                    <GlassCard className="current-hero" variant="strong">
                        <div>
                            <div className="current-location">📍 {loc?.name}, {loc?.country}</div>
                            <div className="current-city">{loc?.name}</div>
                            <div className="current-desc">{w.weather_descriptions?.[0]}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                                Local time: {loc?.localtime}
                            </div>
                        </div>
                        <div className="current-temp-block">
                            {w.weather_icons?.[0] && (
                                <img className="current-weather-icon" src={w.weather_icons[0]} alt={w.weather_descriptions?.[0]} />
                            )}
                            <div className="current-temp">{w.temperature}<span>{unitLabel}</span></div>
                            <div className="current-feels">Feels like {w.feelslike}{unitLabel}</div>
                        </div>
                    </GlassCard>

                    <div className="stats-grid">
                        <StatCard label="Humidity" value={w.humidity} unit="%" icon="💧" bar={w.humidity} />
                        <StatCard label="Wind Speed" value={w.wind_speed} unit="km/h" icon="💨" />
                        <StatCard label="Wind Dir" value={w.wind_dir} unit="" icon="🧭" />
                        <StatCard label="Pressure" value={w.pressure} unit="hPa" icon="🌡" />
                        <StatCard label="Visibility" value={w.visibility} unit="km" icon="👁" />
                        <StatCard label="UV Index" value={w.uv_index} unit="" icon="☀️" bar={w.uv_index * 9} />
                        <StatCard label="Cloud Cover" value={w.cloudcover} unit="%" icon="☁️" bar={w.cloudcover} />
                        <StatCard label="Precip" value={w.precip} unit="mm" icon="🌧" />
                    </div>

                    {w.air_quality && (
                        <GlassCard style={{ padding: 'var(--sp-lg)', marginBottom: 'var(--sp-lg)' }}>
                            <div className="chart-title">Air Quality Index</div>
                            <div style={{ marginBottom: 'var(--sp-sm)' }}>
                                <span className={`aqi-badge aqi-${w.air_quality['us-epa-index']}`}>
                                    EPA Index: {w.air_quality['us-epa-index']}
                                </span>
                            </div>
                            <div className="aqi-grid">
                                {['co', 'no2', 'o3', 'so2', 'pm2_5', 'pm10'].map(k => (
                                    <div key={k} className="aqi-item">
                                        <div className="aqi-label">{k.toUpperCase()}</div>
                                        <div className="aqi-value">{Number(w.air_quality[k] ?? 0).toFixed(1)}</div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    )}

                    {data.location?.localtime && (
                        <GlassCard style={{ padding: 'var(--sp-lg)' }}>
                            <div className="chart-title">Location Details</div>
                            <div className="astro-grid">
                                <div className="astro-item"><div className="astro-label">Timezone</div><div className="astro-value">{loc?.timezone_id}</div></div>
                                <div className="astro-item"><div className="astro-label">UTC Offset</div><div className="astro-value">{loc?.utc_offset}h</div></div>
                                <div className="astro-item"><div className="astro-label">Latitude</div><div className="astro-value">{loc?.lat}</div></div>
                                <div className="astro-item"><div className="astro-label">Longitude</div><div className="astro-value">{loc?.lon}</div></div>
                            </div>
                        </GlassCard>
                    )}
                </>
            )}
        </div>
    );
}
