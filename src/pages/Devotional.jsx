import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'
import { getTodaysDevotional } from '../data/verses'

export default function Devotional() {
  const { user } = useAuth()
  const [streak, setStreak] = useState(0)
  const [shared, setShared] = useState(false)
  const devotional = getTodaysDevotional()

  useEffect(() => {
    if (!user?.uid) return
    dataService.recordDevotionalOpen(user.uid).then(setStreak)
  }, [user?.uid])

  function handleShare() {
    const shareText = `"${devotional.text}" — ${devotional.verse}\n\nToday's reflection from Faith Connect.`
    if (navigator.share) {
      navigator.share({ title: 'Verse of the Day', text: shareText }).catch(() => {})
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText)
      setShared(true)
      setTimeout(() => setShared(false), 1800)
    }
  }

  return (
    <div className="page">
      <h2 className="page-title">Today</h2>

      <div className="card streak-card">
        <div className="streak-number">🔥 {streak}</div>
        <div className="muted">{streak === 1 ? 'day streak' : 'day streak'}</div>
      </div>

      <div className="card devotional-card">
        <div className="modal-eyebrow">Verse of the Day</div>
        <div className="modal-verse-ref">{devotional.verse}</div>
        <p className="modal-verse-text">{devotional.text}</p>
        <h3 className="reflection-heading">Reflection</h3>
        <p className="modal-reflection">{devotional.reflection}</p>
        <button className="btn btn-primary btn-block" onClick={handleShare}>
          {shared ? 'Copied to clipboard ✓' : '📤 Share'}
        </button>
      </div>
    </div>
  )
}
