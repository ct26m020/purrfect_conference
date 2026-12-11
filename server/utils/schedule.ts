import conferenceData from '../../app/data/conference-data.json'

type Session = (typeof conferenceData.sessions)[number]

// Laufzeit-Kopie des Zeitplans. Sie ersetzt im Prototyp ein echtes Backend
// (siehe ADR Schritt 2, Abschnitt 2): Änderungen wirken ohne neuen Build.
// Nach einem Neustart des Servers gilt wieder der Stand aus der JSON-Datei.
const sessions: Session[] = structuredClone(conferenceData.sessions)

export function getSessions() {
  return sessions
}

export function findSession(id: string) {
  return sessions.find(session => session.id === id)
}

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 1440
// Stunden und Minuten immer zweistellig, z. B. "09:05"
const TIME_PART_LENGTH = 2

const padTimePart = (value: number) => String(value).padStart(TIME_PART_LENGTH, '0')

function shiftTime(time: string, minutes: number) {
  const [hours = 0, mins = 0] = time.split(':').map(Number)
  // Doppeltes Modulo: auch negative Verschiebungen über Mitternacht landen im Bereich 00:00–23:59
  const total = (((hours * MINUTES_PER_HOUR + mins + minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  return `${padTimePart(Math.floor(total / MINUTES_PER_HOUR))}:${padTimePart(total % MINUTES_PER_HOUR)}`
}

export function shiftSession(id: string, minutes: number) {
  const session = findSession(id)
  if (!session) {
    return undefined
  }

  session.startTime = shiftTime(session.startTime, minutes)
  session.endTime = shiftTime(session.endTime, minutes)
  return session
}
