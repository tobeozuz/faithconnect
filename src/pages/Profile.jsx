import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

export default function Profile() {
  const { user, refreshProfile } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await dataService.updateProfile(user.uid, { name, bio })
      await refreshProfile()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  const initial = (name || user?.email || '?').charAt(0).toUpperCase()

  return (
    <div className="page">
      <div className="profile-header">
        <div className="avatar avatar-lg" style={{ background: user?.avatarColor || '#7c5cff' }}>
          {initial}
        </div>
        <div>
          <h2 className="page-title" style={{ marginBottom: 2 }}>
            {user?.name}
          </h2>
          <div className="muted">{user?.email}</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="card form-card">
        <label>
          Display name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Bio
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Tell the community a little about you"
          />
        </label>
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
        </button>
      </form>

      <div className="card muted-card">
        <strong>Coming soon</strong>
        <p className="muted" style={{ marginTop: 6 }}>
          Testimonies, Direct Messages, Music &amp; Movies, Giving, and Live &amp; Discovery are
          planned in later builds, per the Faith Connect roadmap.
        </p>
      </div>
    </div>
  )
}
