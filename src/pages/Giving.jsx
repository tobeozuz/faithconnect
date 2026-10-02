import { givingOptions, givingCategories } from '../data/giving'

export default function Giving() {
  return (
    <div className="page">
      <h2 className="page-title">Support the Vision</h2>

      <div className="card giving-intro-card">
        <p style={{ margin: 0 }}>
          Faith Connect is built as a ministry, not a business — no ads, no premium
          tiers, nothing here is ever required to use any part of the app. Giving is
          completely free-will.
        </p>
      </div>

      <h3 className="section-heading">Give</h3>
      <div className="post-list">
        {givingOptions.map((opt) => (
          <a
            key={opt.id}
            className="card giving-option-row"
            href={opt.url}
            target="_blank"
            rel="noreferrer"
          >
            <div className="giving-icon">{opt.icon}</div>
            <div>
              <div className="post-author">{opt.label}</div>
              <div className="muted">{opt.description}</div>
            </div>
            <div className="giving-arrow">→</div>
          </a>
        ))}
      </div>

      <h3 className="section-heading">Where it goes</h3>
      <div className="card">
        {givingCategories.map((c) => (
          <div key={c.id} className="giving-category-row">
            <strong>{c.label}</strong>
            <div className="muted">{c.description}</div>
          </div>
        ))}
      </div>

      <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>
        "Seek ye first the kingdom of God and His righteousness, and all these things
        shall be added unto you." — Matthew 6:33
      </p>
    </div>
  )
}