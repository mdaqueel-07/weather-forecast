import { useState } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getMarineWeather } from '../services/weatherApi';
import GlassCard from '../components/UI/GlassCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorState from '../components/UI/ErrorState';

export default function MarinePage() {
    const [lat, setLat] = useState('');
    const [lon, setLon] = useState('');
    const [units, setUnits] = useState('m');
    const { data, loading, error, fetch } = useWeather(getMarineWeather);

    const handleSearch = (e) => {
        e.preventDefault();
        if (lat.trim() && lon.trim()) fetch({ latitude: lat.trim(), longitude: lon.trim(), units });
    };

    const marineEntries = data?.marine ? Object.entries(data.marine) : [];
    const firstDay = marineEntries[0]?.[1];
    const hourly = firstDay?.hourly || [];
    const tides = firstDay?.tides || [];

    return (
        <div>
            <div className="page-header">
                <div className="page-header-icon">🌊</div>
                <div>
                    <div className="page-header-title">Marine Weather</div>
                    <div className="page-header-sub">Ocean conditions, wave height, and tidal data</div>
                </div>
            </div>

            <div className="search-section">
                <form onSubmit={handleSearch}>
                    <div className="marine-input-group">
                        <label className="input-field-label">
                            Latitude
                            <input
                                className="coord-input search-input"
                                style={{ paddingLeft: 14 }}
                                type="number"
                                step="any"
                                placeholder="e.g. 51.5074"
                                value={lat}
                                onChange={e => setLat(e.target.value)}
                            />
                        </label>
                        <label className="input-field-label">
                            Longitude
                            <input
                                className="coord-input search-input"
                                style={{ paddingLeft: 14 }}
                                type="number"
                                step="any"
                                placeholder="e.g. -0.1278"
                                value={lon}
                                onChange={e => setLon(e.target.value)}
                            />
                        </label>
                    </div>
                    <div className="search-bar-wrapper" style={{ marginTop: 12 }}>
                        <label className="filter-label">
                            Units
                            <select className="filter-select" value={units} onChange={e => setUnits(e.target.value)}>
                                <option value="m">Metric</option>
                                <option value="f">Imperial</option>
                                <option value="s">Scientific</option>
                            </select>
                        </label>
                        <button className="search-btn" type="submit" disabled={loading}>
                            {loading ? <LoadingSpinner small /> : '🌊'} Get Marine Data
                        </button>
                    </div>
                </form>
            </div>

            {loading && <LoadingSpinner text="Fetching marine data…" />}
            {error && <ErrorState error={error} />}

            {!loading && !error && !data && (
                <div className="empty-state">
                    <div className="empty-icon">⚓</div>
                    <div className="empty-title">Enter coordinates</div>
                    <div className="empty-desc">Provide latitude and longitude to retrieve marine weather, wave height, and tidal information.</div>
                </div>
            )}

            {!loading && !error && data && (
                <>
                    {tides.length > 0 && (
                        <GlassCard style={{ padding: 'var(--sp-lg)', marginBottom: 'var(--sp-lg)' }}>
                            <div className="chart-title">Tidal Data</div>
                            <div className="historical-table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr><th>Time (UTC)</th><th>Tide Type</th><th>Height (m)</th></tr>
                                    </thead>
                                    <tbody>
                                        {tides[0]?.tide_data?.map((t, i) => (
                                            <tr key={i}>
                                                <td>{t.tideTime}</td>
                                                <td style={{ textTransform: 'capitalize', color: t.tide_type === 'HIGH' ? 'var(--accent-teal)' : 'var(--text-secondary)' }}>
                                                    {t.tide_type === 'HIGH' ? '▲' : '▼'} {t.tide_type}
                                                </td>
                                                <td>{t.tideHeight_mt} m</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </GlassCard>
                    )}

                    {hourly.length > 0 && (
                        <GlassCard style={{ padding: 'var(--sp-lg)' }}>
                            <div className="chart-title">Hourly Marine Conditions — {marineEntries[0]?.[0]}</div>
                            <div className="historical-table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Time</th><th>Sig Wave Ht</th><th>Swell Ht</th><th>Swell Dir</th>
                                            <th>Swell Period</th><th>Wind Wave Ht</th><th>Water Temp</th><th>Wind</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {hourly.map((h, i) => (
                                            <tr key={i}>
                                                <td>{String(h.time).padStart(4, '0').replace(/(\d{2})(\d{2})/, '$1:$2')}</td>
                                                <td>{h.sigHeight_m} m</td>
                                                <td>{h.swellHeight_m} m</td>
                                                <td>{h.swellDir16Point ?? h.swellDir}°</td>
                                                <td>{h.swellPeriod_secs} s</td>
                                                <td>{h.windWaveHeight_m ?? '—'} m</td>
                                                <td>{h.waterTemp_C ?? '—'}°C</td>
                                                <td>{h.windspeedKmph} km/h {h.winddir16Point}</td>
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
