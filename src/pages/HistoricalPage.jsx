import { useState } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getHistorical } from '../services/weatherApi';
import GlassCard from '../components/UI/GlassCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorState from '../components/UI/ErrorState';
import { format, subDays } from 'date-fns';

export default function HistoricalPage() {
    const [query, setQuery] = useState('');
    const [date, setDate] = useState(format(subDays(new Date(), 3), 'yyyy-MM-dd'));
    const [units, setUnits] = useState('m');
    const { data, loading, error, fetch } = useWeather(getHistorical);
    const unitLabel = units === 'f' ? '°F' : units === 's' ? 'K' : '°C';

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) fetch({ query: query.trim(), historical_date: date, units });
    };

    const histEntry = data?.historical ? Object.entries(data.historical)[0] : null;
    const day = histEntry?.[1];
    const summary = day;
    const hourly = day?.hourly || [];

    return (
        <div>
            <div className="page-header">
                <div className="page-header-icon">📊</div>
                <div>
                    <div className="page-header-title">Historical Weather</div>
                    <div className="page-header-sub">Past weather data for any date and location</div>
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
                            Date
                            <input
                                type="date"
                                className="filter-select"
                                value={date}
                                max={format(subDays(new Date(), 1), 'yyyy-MM-dd')}
                                onChange={e => setDate(e.target.value)}
                            />
                        </label>
                        <label className="filter-label">
                            Units
                            <select className="filter-select" value={units} onChange={e => setUnits(e.target.value)}>
                                <option value="m">°C (Metric)</option>
                                <option value="f">°F (Imperial)</option>
                                <option value="s">K (Scientific)</option>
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
                    <div className="empty-icon">📊</div>
                    <div className="empty-title">Look up historical data</div>
                    <div className="empty-desc">Choose a location and date to retrieve past weather records.</div>
                </div>
            )}

            {!loading && !error && data && summary && (
                <>
                    <div className="historical-summary">
                        {[
                            { label: 'Max Temp', value: `${summary.maxtemp_c ?? summary.maxtemp}${unitLabel}`, icon: '🌡' },
                            { label: 'Min Temp', value: `${summary.mintemp_c ?? summary.mintemp}${unitLabel}`, icon: '❄️' },
                            { label: 'Avg Temp', value: `${summary.avgtemp_c ?? summary.avgtemp}${unitLabel}`, icon: '🌡' },
                            { label: 'Sunshine Hrs', value: `${summary.sunHour ?? '—'} hrs`, icon: '☀️' },
                            { label: 'UV Index', value: summary.uvIndex ?? '—', icon: '🔆' },
                            { label: 'Snow (cm)', value: summary.totalSnow_cm ?? 0, icon: '🌨' },
                        ].map(item => (
                            <GlassCard key={item.label} className="stat-card">
                                <div className="stat-label"><span>{item.icon}</span>{item.label}</div>
                                <div className="stat-value" style={{ fontSize: 18 }}>{item.value}</div>
                            </GlassCard>
                        ))}
                    </div>

                    {hourly.length > 0 && (
                        <GlassCard style={{ padding: 'var(--sp-lg)' }}>
                            <div className="chart-title">Hourly Breakdown — {histEntry[0]}</div>
                            <div className="historical-table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Time</th><th>Temp</th><th>Feels</th><th>Humidity</th>
                                            <th>Wind</th><th>Pressure</th><th>Visibility</th><th>Rain %</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {hourly.map((h, i) => (
                                            <tr key={i}>
                                                <td>{String(h.time).padStart(4, '0').replace(/(\d{2})(\d{2})/, '$1:$2')}</td>
                                                <td>{h.tempC ?? h.temperature}{unitLabel}</td>
                                                <td>{h.FeelsLikeC ?? h.feelslike}{unitLabel}</td>
                                                <td>{h.humidity}%</td>
                                                <td>{h.windspeedKmph ?? h.wind_speed} km/h {h.winddir16Point ?? h.wind_dir}</td>
                                                <td>{h.pressure} hPa</td>
                                                <td>{h.visibility ?? '—'} km</td>
                                                <td>{h.chanceofrain ?? '—'}%</td>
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
