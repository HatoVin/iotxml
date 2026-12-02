import { useState } from 'react'
import {
  dummyBpmHistoryByDevice,
  dummyDeviceMeta,
  dummyDevices,
  dummySosEventsByDevice,
  dummyUsers,
} from '../data/dummy'
import { DataContext } from './useData'

// State bersama untuk semua peran. Tahap ini hanya data contoh: tidak ada baca/tulis Firebase,
// dan perubahan (tanggapan, penugasan) hilang saat halaman di-refresh.
export function DataProvider({ children }) {
  const [eventsByDevice, setEventsByDevice] = useState(dummySosEventsByDevice)
  const [users, setUsers] = useState(dummyUsers)

  function acknowledge(deviceId, eventId, userId) {
    setEventsByDevice((all) => ({
      ...all,
      [deviceId]: {
        ...all[deviceId],
        [eventId]: {
          ...all[deviceId][eventId],
          acknowledged: true,
          acknowledged_by: userId,
          acknowledged_at_ms: Date.now(),
        },
      },
    }))
  }

  // Satu gelang dipegang satu penanggap; userId null = belum ditugaskan.
  function assignDevice(deviceId, userId) {
    setUsers((all) =>
      all.map((u) => {
        const others = u.device_ids.filter((id) => id !== deviceId)
        return { ...u, device_ids: u.id === userId ? [...others, deviceId].sort() : others }
      }),
    )
  }

  const deviceIds = Object.keys(dummyDevices)
  const eventsOf = (deviceId) =>
    Object.entries(eventsByDevice[deviceId] || {})
      .map(([id, e]) => ({ id, deviceId, ...e }))
      .sort((a, b) => b.timestamp_ms - a.timestamp_ms)
  const pendingOf = (deviceId) => eventsOf(deviceId).filter((e) => !e.acknowledged).length

  const value = {
    deviceIds,
    devices: dummyDevices,
    users,
    caregivers: users.filter((u) => u.role === 'caregiver'),
    wearerOf: (deviceId) => dummyDeviceMeta[deviceId]?.wearer_name || '-',
    bpmHistoryOf: (deviceId) => dummyBpmHistoryByDevice[deviceId] || [],
    eventsOf,
    pendingOf,
    allEvents: deviceIds.flatMap(eventsOf).sort((a, b) => b.timestamp_ms - a.timestamp_ms),
    totalPending: deviceIds.reduce((sum, id) => sum + pendingOf(id), 0),
    userName: (userId) => users.find((u) => u.id === userId)?.name || '-',
    devicesOf: (userId) => users.find((u) => u.id === userId)?.device_ids || [],
    caregiverOf: (deviceId) => users.find((u) => u.device_ids.includes(deviceId)) || null,
    acknowledge,
    assignDevice,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
