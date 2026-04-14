import './BottomNav.css'

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="bottom-nav">
      <button
        className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
        onClick={() => onTabChange('home')}
      >
        <span className="nav-icon">🍽️</span>
        <span className="nav-label">Food</span>
      </button>

      {/* center spacer for FAB */}
      <div className="nav-spacer" />

      <button
        className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
        onClick={() => onTabChange('stats')}
      >
        <span className="nav-icon">📊</span>
        <span className="nav-label">Stats</span>
      </button>
    </nav>
  )
}
