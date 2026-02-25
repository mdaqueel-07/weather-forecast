import { useState } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getForecast } from '../services/weatherApi';
import GlassCard from '../components/UI/GlassCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorState from '../components/UI/ErrorState';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const unitOptions = [
    { value: 'm', label: '°C (Metric)' },
    { value: 'f', label: '°F (Imperial)' },
    { value: 's', label: 'K (Scientific)' },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-layer2)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
            <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
            {payload.map(p => (
                <div key={p.name} style={{ color: p.color }}>
                    {p.name}: <strong>{p.value}</strong>
                </div>
            ))}
        </div>
    );
};

export default function ForecastPage() {
    const [query, setQuery] = useState('');
    const [days, setDays] = useState(3);
    const [units, setUnits] = useState('m');
    const { data, loading, error, fetch } = useWeather(getForecast);
    const unitLabel = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) fetch({ query: query.trim(), forecast_days: days, units });
    };

    const forecastEntries = data?.forecast ? Object.entries(data.forecast) : [];

    // Build hourly chart data from first forecast day
    const firstDayKey = forecastEntries[0]?.[0];
    const hourlyData = firstDayKey
        ? (data.forecast[firstDayKey].hourly || []).map(h => ({
            time: `${String(h.time).padStart(4, '0').slice(0, 2)}:${String(h.time).padStart(4, '0').slice(2)}`,
            Temp: h.tempC ?? h.temperature,
            'Feels Like': h.FeelsLikeC ?? h.feelslike,
            Precip: h.chanceofrain,
        }))
        : [];

    return (
        <div>
            <div className="page-header">
                <div className="page-header-icon">📅</div>
                <div>
                    <div className="page-header-title">Weather Forecast</div>
                    <div className="page-header-sub">Multi-day forecast with hourly breakdown</div>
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
                            Days
                            <select className="filter-select" value={days} onChange={e => setDays(Number(e.target.value))}>
                                {[1, 2, 3, 5, 7, 14].map(d => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}
                            </select>
                        </label>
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
                    <div className="empty-icon">📅</div>
                    <div className="empty-title">Search for a forecast</div>
                    <div className="empty-desc">Enter a location to see multi-day weather forecasts with hourly data.</div>
                </div>
            )}

            {!loading && !error && data && (
                <>
                    {/* Daily Cards */}
                    <div className="forecast-grid">
                        {forecastEntries.map(([date, day]) => (
                            <GlassCard key={date} className="forecast-card">
                                <div className="forecast-date">{new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                                {day.hourly?.[0]?.weatherIconUrl?.[0]?.value && (
                                    <img className="forecast-icon" src={day.hourly[0].weatherIconUrl[0].value} alt="icon" />
                                )}
                                <div className="forecast-temps">
                                    <span className="forecast-max">{day.maxtemp_c ?? day.maxtemp}{unitLabel}</span>
                                    <span className="forecast-min">/ {day.mintemp_c ?? day.mintemp}{unitLabel}</span>
                                </div>
                                <div className="forecast-avg">Avg {day.avgtemp_c ?? day.avgtemp}{unitLabel}</div>
                                <div className="forecast-detail">
                                    <span>💧 {day.hourly?.reduce((s, h) => s + (h.chanceofrain || 0), 0) / (day.hourly?.length || 1) | 0}%</span>
                                    <span>🌬 {day.hourly?.[4]?.windspeedKmph ?? '—'} km/h</span>
                                </div>
                            </GlassCard>
                        ))}
                    </div>

                    {/* Hourly chart */}
                    {hourlyData.length > 0 && (
                        <GlassCard className="chart-wrapper">
                            <div className="chart-title">Hourly Temperature — {firstDayKey}</div>
                            <ResponsiveContainer width="100%" height={220}>
                                <LineChart data={hourlyData} margin={{ right: 12 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                    <Line type="monotone" dataKey="Temp" stroke="var(--accent-amber)" strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="Feels Like" stroke="var(--accent-teal)" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    )}

                    {/* Hourly table for first day */}
                    {forecastEntries[0]?.[1]?.hourly?.length > 0 && (
                        <GlassCard style={{ padding: 'var(--sp-lg)' }}>
                            <div className="chart-title">Hourly Details — {firstDayKey}</div>
                            <div className="historical-table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Time</th><th>Temp</th><th>Feels</th><th>Humidity</th>
                                            <th>Wind</th><th>Precip %</th><th>Description</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {forecastEntries[0][1].hourly.map((h, i) => (
                                            <tr key={i}>
                                                <td>{String(h.time).padStart(4, '0').replace(/(\d{2})(\d{2})/, '$1:$2')}</td>
                                                <td>{h.tempC ?? h.temperature}{unitLabel}</td>
                                                <td>{h.FeelsLikeC ?? h.feelslike}{unitLabel}</td>
                                                <td>{h.humidity}%</td>
                                                <td>{h.windspeedKmph ?? h.wind_speed} km/h {h.winddir16Point ?? h.wind_dir}</td>
                                                <td>{h.chanceofrain}%</td>
                                                <td>{h.weatherDesc?.[0]?.value ?? h.weather_descriptions?.[0] ?? '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </GlassCard>
                    )}
                </>
            )}
        </div>
    );
}
