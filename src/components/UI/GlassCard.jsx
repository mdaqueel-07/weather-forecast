export default function GlassCard({ children, className = '', variant = '', style = {} }) {
    const cls = `glass-card ${variant ? `glass-card-${variant}` : ''} ${className}`.trim();
    return (
        <div className={cls} style={style}>
            {children}
        </div>
    );
}
