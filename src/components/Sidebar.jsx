export default function Sidebar({ isBeveragesActive, onBeveragesClick }) {
  return (
    <aside className="sidebar" aria-label="Supermarket categories">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">
          F
        </span>
        <span className="brand__copy">
          <strong>Fresh</strong>
          <small>MARKET</small>
        </span>
      </div>

      <div className="category-list">
        <p className="category-list__label">Explore</p>
        <button
          className={`category-button${isBeveragesActive ? ' is-active' : ''}`}
          type="button"
          onClick={onBeveragesClick}
          aria-pressed={isBeveragesActive}
        >
          <span className="category-button__icon" aria-hidden="true">
            🥤
          </span>
          <span>Beverages</span>
          <span className="category-button__arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>

      <p className="sidebar__hint">Select a category to explore the store</p>
    </aside>
  )
}
