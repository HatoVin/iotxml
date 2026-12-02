// Pembungkus lama: data contoh sekarang ada di src/data/mock/.
// Hanya dipakai hook Firebase lama (useDevice, useSosEvents) yang disimpan dan tidak dipakai halaman.
import { createBpmHistory, createMockState } from './mock'

const mock = createMockState()

export const dummyDevice = mock.devices['wristband-01']
export const dummySosEvents = mock.eventsByDevice['wristband-01']
export const dummyBpmHistory = createBpmHistory('wristband-01', dummyDevice, Date.now())
