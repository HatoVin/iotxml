// Preferensi pribadi pengguna (Pengaturan). Disimpan di data pengguna (users[].prefs).
export const DEFAULT_PREFS = {
  bio: '',
  notify: 'all', // all | critical | none (suara alarm)
  lowBattery: true,
  offline: true,
  // Tampilan Gelang Saya. layout: row (kartu lebar) | grid (kotak) | list (ringkas)
  deviceView: { layout: 'row', chart: true, info: true, map: true },
}

export const prefsOf = (account) => ({
  ...DEFAULT_PREFS,
  ...account?.prefs,
  deviceView: { ...DEFAULT_PREFS.deviceView, ...account?.prefs?.deviceView },
})

// SOS yang membunyikan alarm menurut pilihan "Beri tahu saya tentang".
// Banner alarm tetap menampilkan semua SOS; pilihan ini hanya mengatur suara.
export const audibleEvents = (events, notify) =>
  notify === 'none' ? [] : notify === 'critical' ? events.filter((e) => e.urgency === 'CRITICAL') : events
