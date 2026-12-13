import { useEffect, useMemo, useRef, useState } from 'react'
import { createBpmHistory, createMockState, sampleLocation } from '../data/mock'
import { MAX_POINTS, tick } from '../data/simulator'
import { clearStore, loadStore, saveStore } from '../data/storage'
import { OFFLINE_TIMEOUT_S } from '../utils/format'
import { liveNotifications } from '../utils/notifications'
import { eventStatus, isEventOpen } from '../utils/status'
import { DataContext } from './useData'

// Sumber data tunggal untuk semua halaman. Dua mode lewat VITE_DATA_MODE:
//   demo     → data contoh + simulator, semua perubahan disimpan di localStorage
//   firebase → gelang, kejadian SOS, dan akun dari Firebase. Yang ditulis balik hanya tanggapan SOS,
//              perintah Cari gelang, dan users/. Nama pemakai, pengaturan, dan tanda notifikasi
//              sudah dibaca tersimpan di localStorage browser ini.
const DATA_MODE = import.meta.env.VITE_DATA_MODE === 'firebase' ? 'firebase' : 'demo'
const DEMO = DATA_MODE === 'demo'
const KEY = DEMO ? 'sos-demo-data-v1' : 'sos-fb-overlay-v1'
const DEMO_LOCATE_MS = 3000 // mode demo: gelang menjawab "Cari gelang" setelah 3 detik
const DEMO_CONNECT_MS = 5000 // mode demo: gelang baru tersambung setelah 5 detik

function initialStore() {
  const saved = loadStore(KEY, DEMO ? ['devices', 'eventsByDevice'] : ['eventPatches'])
  // Firebase: tanggapan yang belum terkirim saat halaman ditutup tidak pernah sampai ke server,
  // jadi tidak ditampilkan lagi seolah-olah sudah tersimpan.
  if (saved) return DEMO ? saved : { ...saved, eventPatches: {} }
  const mock = createMockState()
  if (DEMO) return mock
  // Firebase: gelang, kejadian, dan akun datang dari Firebase, bukan dari data contoh.
  return {
    version: mock.version,
    settings: mock.settings,
    deviceMeta: { [import.meta.env.VITE_DEVICE_ID || 'wristband-01']: {} },
    users: [],
    notifications: [],
    prefs: {}, // preferensi per uid
    readIds: [], // notifikasi yang sudah dibaca
    eventPatches: {},
  }
}

const NO_REMOTE = { devices: {}, eventsByDevice: {}, users: null }
const DONE = { ok: true }

// Nama gelang selama nama pemakainya belum diisi: wristband-01 → Gelang 01
const plainName = (deviceId) => `Gelang ${deviceId.replace(/^wristband-/, '')}`

// Mode firebase: gelang yang belum mengirim data tampil offline abu-abu ("Tidak diketahui").
const NO_DATA = {
  status: 'OFFLINE',
  last_seen_ms: 0,
  battery_pct: null,
  bpm: 0,
  bpm_valid: false,
  sos_active: false,
  urgency: 'NORMAL',
  model_version: null,
}

const historyFrom = (devices) =>
  Object.fromEntries(
    Object.entries(devices).map(([id, d]) => [id, createBpmHistory(id, d, Date.now())]),
  )

// Event lama tanpa trigger_source dianggap gesture; acknowledged selalu sejalan dengan status.
const normalizeEvent = (e) => ({
  ...e,
  trigger_source: e.trigger_source || 'gesture',
  status: eventStatus(e),
})

export function DataProvider({ children }) {
  // store disimpan ke localStorage; history (riwayat BPM) tidak. Disatukan dalam satu state
  // supaya langkah simulator dan aksi pengguna tidak saling menimpa.
  const [state, setState] = useState(() => {
    const store = initialStore()
    return { store, history: DEMO ? historyFrom(store.devices) : {} }
  })
  const { store, history } = state
  const setStore = (fn) => setState((st) => ({ ...st, store: fn(st.store) }))
  const [remote, setRemote] = useState(NO_REMOTE)
  // Sesi Firebase: ready false = masih memeriksa apakah pengguna sudah masuk.
  const [session, setSession] = useState({ ready: DEMO, profile: null })
  const profile = session.profile?.status === 'active' ? session.profile : null
  const uid = profile?.id || null
  const isAdmin = profile?.role === 'admin'
  // Keadaan koneksi milik uid yang tercatat; pengguna lain mulai lagi dari "connecting".
  const [conn, setConn] = useState({ uid: null, status: 'connecting', error: null })
  // Jam untuk timeout offline: gelang yang lama tidak mengirim data dianggap offline
  // walaupun data terakhirnya masih ONLINE (gelang mati tidak sempat menulis OFFLINE).
  const [clock, setClock] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 5000)
    return () => clearInterval(timer)
  }, [])

  // Permintaan "Cari gelang" dari browser ini: { <deviceId>: waktu permintaan }
  const [locateRequests, setLocateRequests] = useState({})

  // Akun. Firebase: admin membaca semua akun, penanggap hanya akunnya sendiri.
  const users = useMemo(() => {
    if (DEMO) return store.users
    const list = (isAdmin && remote.users) || (profile ? [profile] : [])
    return list.map((u) => ({ ...u, prefs: store.prefs[u.id] }))
  }, [store.users, store.prefs, remote.users, profile, isAdmin])

  // Gelang. Firebase: admin = terdaftar di browser ini + semua yang ditugaskan; penanggap = miliknya saja.
  const idsKey = [
    ...new Set([...(DEMO || isAdmin ? Object.keys(store.deviceMeta) : []), ...(DEMO ? [] : users.flatMap((u) => u.device_ids))]),
  ].sort().join()
  const deviceIds = useMemo(() => idsKey.split(',').filter(Boolean), [idsKey])
  const { simRunning, simIntervalMs } = store.settings
  const randomSos = store.settings.simRandomSos !== false

  useEffect(() => saveStore(KEY, store), [store])

  // Simulator mode demo
  useEffect(() => {
    if (!DEMO || !simRunning) return
    const timer = setInterval(() => {
      setState((st) => tick(st.store, st.history, Math.random, Date.now(), simIntervalMs, randomSos))
    }, simIntervalMs)
    return () => clearInterval(timer)
  }, [simRunning, simIntervalMs, randomSos])

  // Mode firebase: sesi masuk. Data pengguna sebelumnya dibuang saat akun berganti.
  const lastUid = useRef(null)
  useEffect(() => {
    if (DEMO) return
    let stop = () => {}
    let cancelled = false
    import('../services/firebaseAuth').then(({ watchSession }) => {
      if (cancelled) return
      stop = watchSession(
        (next) => {
          if (lastUid.current !== (next?.id ?? null)) {
            lastUid.current = next?.id ?? null
            setRemote(NO_REMOTE)
            setLocateRequests({})
            setState((st) => ({ ...st, history: {} }))
          }
          setSession({ ready: true, profile: next })
        },
        (error) => setConn({ uid: null, status: 'error', error }),
      )
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [])

  // Mode firebase: daftar akun (admin)
  useEffect(() => {
    if (DEMO || !uid || !isAdmin) return
    let stop = () => {}
    let cancelled = false
    import('../services/firebaseAuth').then(({ watchUsers }) => {
      if (cancelled) return
      stop = watchUsers(
        (list) => setRemote((r) => ({ ...r, users: list })),
        (error) => setConn({ uid, status: 'error', error }),
      )
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [uid, isAdmin])

  // Mode firebase: data gelang dan kejadian SOS
  useEffect(() => {
    if (DEMO || !uid) return
    let stop = () => {}
    let cancelled = false
    import('../data/firebaseSource').then(({ subscribe }) => {
      if (cancelled) return
      stop = subscribe(deviceIds, {
        onDevice: (id, data) => {
          setConn({ uid, status: 'connected', error: null })
          setRemote((r) => ({ ...r, devices: { ...r.devices, [id]: data } }))
          if (data?.bpm_valid && data.bpm > 0) {
            setState((st) => ({
              ...st,
              history: {
                ...st.history,
                [id]: [...(st.history[id] || []), { t: data.last_seen_ms || Date.now(), bpm: data.bpm }].slice(-MAX_POINTS),
              },
            }))
          }
        },
        onEvents: (id, events) =>
          setRemote((r) => ({ ...r, eventsByDevice: { ...r.eventsByDevice, [id]: events } })),
        onError: (error) => setConn({ uid, status: 'error', error }),
      })
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [uid, deviceIds])

  // Pengguna tanpa gelang tidak menunggu data apa pun, jadi sudah dianggap tersambung.
  const own = conn.uid === uid ? conn : { status: 'connecting', error: null }
  const connection = DEMO ? 'demo' : uid && !deviceIds.length ? 'connected' : own.status
  const connectionError = connection === 'error' ? own.error : null

  // ---- Data efektif ----
  // Gelang terdaftar yang belum mengirim data tampil sebagai NO_DATA (offline abu-abu).
  const timeoutMs = (store.settings.offlineTimeoutS ?? OFFLINE_TIMEOUT_S) * 1000
  const now = Math.max(clock, ...deviceIds.map((id) => (DEMO ? store.devices[id] : remote.devices[id])?.last_seen_ms || 0))
  const devices = Object.fromEntries(
    deviceIds.map((id) => {
      const d = { ...NO_DATA, ...(DEMO ? store.devices[id] : remote.devices[id]) }
      const hasData = Boolean(d.last_seen_ms && d.last_seen_ms > 0)
      const stale = hasData && now - d.last_seen_ms > timeoutMs
      if (!stale) return [id, { ...d, stale: false}]
      return [
              id,
              {
                ...d,
                status: 'OFFLINE',
                stale: true,
                last_sos_active: Boolean(d.sos_active),
                sos_active: false,
              },
            ]
    }),
  )

  const eventsByDevice = useMemo(() => {
    if (DEMO) return store.eventsByDevice
    const merged = {}
    for (const id of deviceIds) {
      const patches = store.eventPatches[id] || {}
      merged[id] = Object.fromEntries(
        Object.entries(remote.eventsByDevice[id] || {}).map(([eid, e]) => [eid, { ...e, ...patches[eid] }]),
      )
    }
    return merged
  }, [store.eventsByDevice, store.eventPatches, remote.eventsByDevice, deviceIds])

  const change = setStore

  // ---- Aksi ----
  // Perubahan akun dan tanggapan SOS mengembalikan { ok } atau { error } (mode firebase: setelah server menjawab).
  async function saveUsers(updates) {
    try {
      const { writeUsers } = await import('../services/firebaseAuth')
      await writeUsers(updates)
      return DONE
    } catch (e) {
      return { error: e.message }
    }
  }

  // Satu gelang satu penanggap: lepas dari pemegang lama, pasang ke yang baru.
  const assignmentUpdates = (deviceId, userId) =>
    Object.fromEntries(
      users
        .filter((u) => u.id === userId || u.device_ids.includes(deviceId))
        .map((u) => [`${u.id}/device_ids/${deviceId}`, u.id === userId || null]),
    )

  // closing: ID kejadian lain yang ditutup bersamaan (tutup banyak sekaligus), supaya alarm ikut padam.
  function updateEvent(deviceId, eventId, patch, closing = []) {
    const full = { ...patch }
    if (full.status) full.acknowledged = full.status !== 'triggered'

    if (!DEMO) {
      const currentEvents = eventsByDevice[deviceId] || {}
      const nextEvents = {
        ...currentEvents,
        [eventId]: { ...currentEvents[eventId], ...full },
      }
      const stillOpen = Object.entries(nextEvents).some(([id, e]) => !closing.includes(id) && isEventOpen(e))
      const clearDeviceSos = !stillOpen

      // Optimistic update di state lokal agar UI langsung berubah
      change((s) => {
        const prev = s.eventPatches[deviceId] || {}
        return {
          ...s,
          eventPatches: {
            ...s.eventPatches,
            [deviceId]: { ...prev, [eventId]: { ...prev[eventId], ...full } },
          },
        }
      })
      if (clearDeviceSos) {
        setRemote((r) => {
          const dev = r.devices[deviceId]
          if (!dev) return r
          return {
            ...r,
            devices: {
              ...r.devices,
              [deviceId]: { ...dev, sos_active: false, urgency: 'NORMAL' },
            },
          }
        })
      }

      // Buang patch lokal setelah server menjawab: kalau tersimpan, datanya sudah ada di Firebase
      // (dan update penanggap lain tidak tertimpa); kalau ditolak, SOS kembali tampil belum ditanggapi.
      const dropPatch = () =>
        change((s) => {
          const devPatches = s.eventPatches[deviceId]
          const evPatch = devPatches?.[eventId]
          if (!evPatch) return s
          const remaining = { ...evPatch }
          for (const [k, v] of Object.entries(full)) {
            if (remaining[k] === v) delete remaining[k]
          }
          const nextDevPatches = { ...devPatches }
          if (Object.keys(remaining).length === 0) delete nextDevPatches[eventId]
          else nextDevPatches[eventId] = remaining
          return { ...s, eventPatches: { ...s.eventPatches, [deviceId]: nextDevPatches } }
        })

      // Write-back ke Firebase RTDB secara asinkron
      return import('../data/firebaseSource')
        .then(({ writeEventPatch }) => writeEventPatch(deviceId, eventId, full, clearDeviceSos))
        .then(() => DONE, (e) => ({ error: e.message }))
        .finally(dropPatch)
    }

    change((s) => {
      const events = { ...s.eventsByDevice[deviceId], [eventId]: { ...s.eventsByDevice[deviceId][eventId], ...full } }
      // Alarm gelang padam hanya kalau semua kejadiannya sudah selesai / alarm palsu.
      const stillOpen = Object.values(events).some(isEventOpen)
      const device = s.devices[deviceId]
      return {
        ...s,
        eventsByDevice: { ...s.eventsByDevice, [deviceId]: events },
        devices: stillOpen || !device
          ? s.devices
          : { ...s.devices, [deviceId]: { ...device, sos_active: false, urgency: 'NORMAL' } },
      }
    })
    return DONE
  }

  function acknowledge(deviceId, eventId, userId) {
    return updateEvent(deviceId, eventId, {
      status: 'acknowledged',
      acknowledged_by: userId,
      acknowledged_at_ms: Date.now(),
    })
  }

  // Cari gelang: minta gelang memindai lokasi sekarang. Firebase: menulis devices/<id>/command.
  // Mode demo: gelang yang online menjawab sendiri; gelang offline tidak menjawab (seperti aslinya).
  async function locateDevice(deviceId, userId) {
    const command = { type: 'locate', at: Date.now(), by: userId }
    setLocateRequests((r) => ({ ...r, [deviceId]: command.at }))
    if (!DEMO) {
      const { writeCommand } = await import('../data/firebaseSource')
      return writeCommand(deviceId, command)
    }
    setTimeout(() => {
      change((s) => {
        const d = s.devices[deviceId]
        if (d?.status !== 'ONLINE') return s
        const now = Date.now()
        const next = { ...d, last_seen_ms: now, location: sampleLocation(deviceId, now, Math.random, true), command_ack_ms: command.at }
        return { ...s, devices: { ...s.devices, [deviceId]: next } }
      })
    }, DEMO_LOCATE_MS)
  }

  // Satu gelang dipegang satu penanggap; userId null = belum ditugaskan.
  function assignDevice(deviceId, userId) {
    if (!DEMO) return saveUsers(assignmentUpdates(deviceId, userId))
    change((s) => ({
      ...s,
      users: s.users.map((u) => {
        const others = u.device_ids.filter((id) => id !== deviceId)
        return { ...u, device_ids: u.id === userId ? [...others, deviceId].sort() : others }
      }),
    }))
    return DONE
  }

  // Firebase: username dan email tidak bisa diubah di sini; peran dan status hanya oleh admin.
  function upsertUser(user) {
    if (!DEMO) {
      if (user.prefs) change((s) => ({ ...s, prefs: { ...s.prefs, [user.id]: user.prefs } }))
      const fields = ['name', 'phone', ...(isAdmin ? ['role', 'status'] : [])].filter((k) => user[k] !== undefined)
      return fields.length ? saveUsers(Object.fromEntries(fields.map((k) => [`${user.id}/${k}`, user[k]]))) : DONE
    }
    change((s) => {
      const exists = s.users.some((u) => u.id === user.id)
      const id = user.id || `user-${Date.now().toString(36)}`
      return {
        ...s,
        users: exists
          ? s.users.map((u) => (u.id === user.id ? { ...u, ...user } : u))
          : [...s.users, { device_ids: [], created_at_ms: Date.now(), ...user, id }],
      }
    })
    return DONE
  }

  function removeUser(userId) {
    if (!DEMO) return saveUsers({ [userId]: null })
    change((s) => ({ ...s, users: s.users.filter((u) => u.id !== userId) }))
    return DONE
  }

  const setDeviceMeta = (deviceId, meta) =>
    change((s) => ({ ...s, deviceMeta: { ...s.deviceMeta, [deviceId]: { ...s.deviceMeta[deviceId], ...meta } } }))

  // Daftarkan gelang baru (Hubungkan Gelang). Nama pemakai disimpan di localStorage.
  // Mode firebase: devices/<id> mulai dibaca, dan penanggapnya ditulis ke users/. Mode demo: gelang "tersambung"
  // sendiri setelah ±5 detik lalu ikut bergerak di simulator.
  function registerDevice(deviceId, { wearer, caregiverId }) {
    change((s) => ({
      ...s,
      deviceMeta: { ...s.deviceMeta, [deviceId]: { wearer_name: wearer, registered_at_ms: Date.now() } },
      users: s.users.map((u) => {
        const others = u.device_ids.filter((id) => id !== deviceId)
        return { ...u, device_ids: u.id === caregiverId ? [...others, deviceId].sort() : others }
      }),
      ...(DEMO && { eventsByDevice: { ...s.eventsByDevice, [deviceId]: s.eventsByDevice[deviceId] || {} } }),
    }))
    if (!DEMO) return caregiverId ? assignDevice(deviceId, caregiverId) : DONE
    setTimeout(() => {
      change((s) =>
        s.deviceMeta[deviceId]
          ? {
              ...s,
              devices: {
                ...s.devices,
                [deviceId]: {
                  status: 'ONLINE',
                  last_seen_ms: Date.now(),
                  battery_pct: 100,
                  bpm: 75,
                  bpm_valid: true,
                  sos_active: false,
                  urgency: 'NORMAL',
                  model_version: 'rf-v1.2',
                  roll_deg: 0,
                  pitch_deg: 0,
                  heading_deg: 0,
                  compass_dir: 'N',
                  location: sampleLocation(deviceId, Date.now()),
                },
              },
            }
          : s,
      )
    }, DEMO_CONNECT_MS)
    return DONE
  }

  // Hapus gelang dari daftar terdaftar (dan dari penugasan). Mode demo ikut menghapus data
  // contohnya; mode firebase hanya melepas penugasannya, data gelang di Firebase tidak dihapus.
  function removeDevice(deviceId) {
    change((s) => {
      const drop = (obj) => Object.fromEntries(Object.entries(obj || {}).filter(([id]) => id !== deviceId))
      return {
        ...s,
        deviceMeta: drop(s.deviceMeta),
        users: s.users.map((u) => ({ ...u, device_ids: u.device_ids.filter((id) => id !== deviceId) })),
        ...(DEMO && { devices: drop(s.devices), eventsByDevice: drop(s.eventsByDevice) }),
      }
    })
    return DEMO ? DONE : assignDevice(deviceId, null)
  }

  // Impor kejadian dari CSV (mode demo). ID yang sudah ada dilewati. Mengembalikan jumlah yang ditambahkan.
  function importEvents(list) {
    // ID SOS harus unik di semua gelang (dipakai ?sos=ID untuk membuka detail).
    const taken = new Set(Object.values(store.eventsByDevice || {}).flatMap((evs) => Object.keys(evs)))
    const fresh = list.filter(({ id, deviceId }) => store.deviceMeta[deviceId] && !taken.has(id) && taken.add(id))
    change((s) => {
      const eventsByDevice = { ...s.eventsByDevice }
      for (const { id, deviceId, ...e } of fresh) {
        if (eventsByDevice[deviceId]?.[id]) continue
        eventsByDevice[deviceId] = { ...eventsByDevice[deviceId], [id]: e }
      }
      return { ...s, eventsByDevice }
    })
    return fresh.length
  }

  // id satu notifikasi, atau array id (mis. semua notifikasi milik pengguna ini)
  const markNotificationRead = (ids) => {
    const set = new Set([ids].flat())
    change((s) => ({
      ...s,
      ...(!DEMO && { readIds: [...new Set([...s.readIds, ...set])].slice(-500) }),
      notifications: s.notifications.map((n) => (set.has(n.id) ? { ...n, read: true } : n)),
    }))
  }

  const addNotification = (n) =>
    change((s) => ({
      ...s,
      notifications: [{ id: `ntf-${Date.now()}`, read: false, ts: Date.now(), ...n }, ...s.notifications],
    }))

  const setSettings = (patch) => change((s) => ({ ...s, settings: { ...s.settings, ...patch } }))

  function resetDemoData() {
    clearStore(KEY)
    const fresh = initialStore()
    setState({ store: fresh, history: DEMO ? historyFrom(fresh.devices) : {} })
  }

  // ---- Turunan ----
  // Firebase: gelang yang namanya belum diisi di browser ini tampil sebagai "Gelang 01".
  const wearerOf = (deviceId) => store.deviceMeta[deviceId]?.wearer_name || (DEMO ? '-' : plainName(deviceId))
  const eventsOf = (deviceId) =>
    Object.entries(eventsByDevice[deviceId] || {})
      .map(([id, e]) => ({ id, deviceId, ...normalizeEvent(e) }))
      .sort((a, b) => b.timestamp_ms - a.timestamp_ms)
  const pendingOf = (deviceId) => eventsOf(deviceId).filter((e) => !e.acknowledged).length
  const allEvents = deviceIds.flatMap(eventsOf).sort((a, b) => b.timestamp_ms - a.timestamp_ms)

  const value = {
    mode: DATA_MODE,
    connection,
    connectionError,
    // Mode firebase: menunggu data pertama (tampilkan skeleton)
    loading: connection === 'connecting',
    // Data terbaru dari gelang mana pun (untuk "Diperbarui x detik lalu")
    lastUpdated: Math.max(0, ...deviceIds.map((id) => devices[id]?.last_seen_ms || 0)),
    deviceIds,
    devices,
    deviceMeta: store.deviceMeta,
    users,
    session,
    // Penanggap yang bisa ditugaskan: hanya yang aktif
    caregivers: users.filter((u) => u.role === 'caregiver' && u.status === 'active'),
    wearerOf,
    bpmHistoryOf: (deviceId) => history[deviceId] || [],
    eventsOf,
    pendingOf,
    allEvents,
    totalPending: allEvents.filter((e) => !e.acknowledged).length,
    // Penanggap tidak bisa membaca akun orang lain di Firebase.
    userName: (userId) => users.find((u) => u.id === userId)?.name || (userId && !DEMO ? 'Pengguna lain' : '-'),
    devicesOf: (userId) => users.find((u) => u.id === userId)?.device_ids || [],
    caregiverOf: (deviceId) => users.find((u) => u.device_ids.includes(deviceId)) || null,
    notifications: DEMO
      ? store.notifications
      : liveNotifications({ deviceIds, devices, allEvents, users: isAdmin ? users : [], wearerOf, readIds: store.readIds }),
    settings: store.settings,
    simulator: {
      available: DEMO,
      running: DEMO && simRunning,
      intervalMs: simIntervalMs,
      setRunning: (running) => setSettings({ simRunning: running }),
      setIntervalMs: (ms) => setSettings({ simIntervalMs: Math.max(500, ms) }),
      randomSos,
      setRandomSos: (on) => setSettings({ simRandomSos: on }),
    },
    // Permintaan terbaru, termasuk dari pengguna lain (devices/<id>/command)
    locateAt: (deviceId) => Math.max(locateRequests[deviceId] || 0, devices[deviceId]?.command?.at || 0) || null,
    locateDevice,
    acknowledge,
    updateEvent,
    assignDevice,
    upsertUser,
    removeUser,
    setDeviceMeta,
    removeDevice,
    registerDevice,
    importEvents,
    markNotificationRead,
    addNotification,
    setSettings,
    resetDemoData,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
