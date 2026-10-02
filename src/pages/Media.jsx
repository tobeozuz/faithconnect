import { useState } from 'react'
import { musicSections, movieSections } from '../data/media'

export default function Media() {
  const [tab, setTab] = useState('music')

  return (
    <div className="page">
      <h2 className="page-title">Music &amp; Movies</h2>

      <div className="segmented-control">
        <button
          className={`segmented-btn ${tab === 'music' ? 'segmented-active' : ''}`}
          onClick={() => setTab('music')}
        >
          🎵 Music
        </button>
        <button
          className={`segmented-btn ${tab === 'movies' ? 'segmented-active' : ''}`}
          onClick={() => setTab('movies')}
        >
          🎬 Movies
        </button>
      </div>

      {tab === 'music' ? <MusicTab /> : <MoviesTab />}

      <p className="muted" style={{ marginTop: 18, textAlign: 'center' }}>
        Phase 1: curated embedded content — no licensing needed. Original self-funded
        worship music &amp; films are a Phase 2 build.
      </p>
    </div>
  )
}

function MusicTab() {
  return (
    <>
      <MediaSection title="Worship" items={musicSections.worship} subtitleKey="artist" />
      <MediaSection title="Praise" items={musicSections.praise} subtitleKey="artist" />
    </>
  )
}

function MoviesTab() {
  return (
    <>
      <MediaSection title="African" items={movieSections.african} subtitleKey="creator" />
      <MediaSection title="Western" items={movieSections.western} subtitleKey="creator" />
    </>
  )
}

function MediaSection({ title, items, subtitleKey }) {
  return (
    <div className="media-section">
      <h3 className="section-heading" style={{ marginTop: 20 }}>
        {title}
      </h3>
      <div className="media-grid">
        {items.map((item, idx) => (
          <div className="card media-card" key={idx}>
            <div className="media-embed-wrap">
              <iframe
                src={item.embedUrl}
                title={item.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="media-card-title">{item.title}</div>
            <div className="muted">{item[subtitleKey]}</div>
          </div>
        ))}
      </div>
    </div>
  )
}