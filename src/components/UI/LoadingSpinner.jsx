export default function LoadingSpinner({ text = 'Fetching weather data…', small = false }) {
    if (small) return <div className="spinner spinner-sm" />;
    return (
        <div className="spinner-wrapper">
            <div className="spinner" />
            <span className="spinner-text">{text}</span>
        </div>
    );
}
