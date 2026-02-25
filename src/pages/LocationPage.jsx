import { useState } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getLocationAutocomplete } from '../services/weatherApi';
import GlassCard from '../components/UI/GlassCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorState from '../components/UI/ErrorState';

export default function LocationPage() {
    const [query, setQuery] = useState('');
    const { data, loading, error, fetch } = useWeather(getLocationAutocomplete);

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) fetch({ query: query.trim() });
    };

    const results = data?.results || [];

    return (
        <div>
            <div className="page-header">
                <div className="page-header-icon">📍</div>
                <div>
                    <div className="page-header-title">Location Search</div>
                    <div className="page-header-sub">Autocomplete location lookup and geo details</div>
                </div>
            </div>

            <div className="search-section">
                <form className="search-bar-wrapper" onSubmit={handleSearch}>
                    <div className="search-input-group">
                        <span className="search-icon">🔍</span>
                        <input
                            className="search-input"
                            type="text"
                            placeholder="Start typing a city name…"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                    </div>
                    <button className="search-btn" type="submit" disabled={loading}>
                        {loading ? <LoadingSpinner small /> : '📍'} Search
                    </button>
                </form>
            </div>

            {loading && <LoadingSpinner text="Looking up locations…" />}
            {error && <ErrorState error={error} />}

            {!loading && !error && !data && (
                <div className="empty-state">
                    <div className="empty-icon">🗺️</div>
                    <div className="empty-title">Search for a location</div>
                    <div className="empty-desc">Enter a city, region, or place name to get matching locations with coordinates.</div>
                </div>
            )}

            {!loading && !error && data && results.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">🔎</div>
                    <div className="empty-title">No results found</div>
                    <div className="empty-desc">Try a different search term.</div>
                </div>
            )}

            {!loading && !error && results.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
                    {results.map((r, i) => (
                        <GlassCard
                            key={i}
                            style={{ padding: 'var(--sp-lg)', display: 'flex', alignItems: 'center', gap: 'var(--sp-lg)', cursor: 'pointer' }}
                        >
                            <div style={{ fontSize: 28 }}>📍</div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {r.name}
                                    {r.region && <span style={{ fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 8 }}>{r.region}</span>}
                                </div>
                                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{r.country}</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {r.lat}°N, {r.lon}°E
                                </div>
                                {r.timezone_id && (
                                    <div style={{ fontSize: 11, color: 'var(--accent-teal)' }}>{r.timezone_id}</div>
                                )}
                            </div>
                        </GlassCard>
                    ))}
                </div>
            )}
        </div>
    );
}
