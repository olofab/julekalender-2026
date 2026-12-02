import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { LAST_PROFILE_KEY, readString } from '../lib/storage'
import { isProfil } from '../lib/types'
import { Icon } from './icons/Icon'

export function ProfilePicker() {
  const [params] = useSearchParams()
  const dato = params.get('dato')
  const qs = dato ? `?dato=${encodeURIComponent(dato)}` : ''

  useEffect(() => {
    document.title = 'Julekalender 2026'
  }, [])

  if (!params.has('velg')) {
    const last = readString(LAST_PROFILE_KEY)
    if (isProfil(last)) return <Navigate to={`/${last}${qs}`} replace />
  }

  return (
    <main className="picker">
      <h1 className="picker__title">Julekalender</h1>
      <p className="picker__sub">Desember 2026</p>
      <nav className="picker__cards" aria-label="Velg kalender">
        <Link className="profile-card" to={`/andreas${qs}`}>
          <Icon name="kettlebell" />
          <span>
            <span className="profile-card__name">Andreas</span>
            <span className="profile-card__desc">Kettlebell og kroppsvekt, med løping innimellom</span>
          </span>
        </Link>
        <Link className="profile-card" to={`/sofie${qs}`}>
          <Icon name="starbow" />
          <span>
            <span className="profile-card__name">Sofie</span>
            <span className="profile-card__desc">{'Rolige styrkeøvelser for 3.\u00a0trimester'}</span>
          </span>
        </Link>
        <Link className="profile-card" to={`/julie${qs}`}>
          <Icon name="skis" />
          <span>
            <span className="profile-card__name">Julie</span>
            <span className="profile-card__desc">Treningsstudio med fokus på rumpe og lår, og mye løping og tur</span>
          </span>
        </Link>
      </nav>
    </main>
  )
}
