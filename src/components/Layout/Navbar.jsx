import { NavLink } from 'react-router-dom';

const tabs = [
    { to: '/', label: 'Current', icon: '🌤', badge: null },
    { to: '/forecast', label: 'Forecast', icon: '📅', badge: 'Pro' },
    { to: '/historical', label: 'Historical', icon: '📊', badge: 'Std' },
    { to: '/marine', label: 'Marine', icon: '🌊', badge: 'Std' },
    { to: '/location', label: 'Location', icon: '📍', badge: null },
];

export default function Navbar() {
    return (
        <nav className="navbar">
            <NavLink to="/" className="navbar-brand">
                <div className="navbar-logo-icon">⬡</div>
                <div className="navbar-logo-text">Weather<span>Atlas</span></div>
            </NavLink>

            <div className="navbar-tabs">
                {tabs.map((tab) => (
                    <NavLink
                        key={tab.to}
                        to={tab.to}
                        end={tab.to === '/'}
                        className={({ isActive }) => `navbar-tab${isActive ? ' active' : ''}`}
                    >
                        <span>{tab.icon}</span>
                        {tab.label}
                        {tab.badge && <span className="navbar-badge">{tab.badge}</span>}
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
