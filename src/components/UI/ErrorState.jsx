export default function ErrorState({ error }) {
    const isPlanError = error?.includes('not_supported_on_plan') || error?.includes('603') || error?.includes('609');

    return (
        <div className="error-state glass-card" style={{ padding: '2rem' }}>
            <div className="error-icon">{isPlanError ? '🔒' : '⚠️'}</div>
            <div className="error-title">
                {isPlanError ? 'Plan Restriction' : 'Request Failed'}
            </div>
            {isPlanError ? (
                <div className="error-message">
                    This endpoint requires a higher WeatherStack subscription plan.<br />
                    <a href="https://weatherstack.com/pricing" target="_blank" rel="noreferrer"
                        style={{ color: 'var(--accent-amber)', marginTop: '8px', display: 'inline-block' }}>
                        Upgrade your plan →
                    </a>
                </div>
            ) : (
                <div className="error-message">{error}</div>
            )}
            <div className="error-badge">
                <span>⚡</span> {error?.split(':')[0] || 'Error'}
            </div>
        </div>
    );
}
