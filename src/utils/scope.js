// Data yang relevan untuk pengguna yang sedang masuk.

// Admin melihat semua notifikasi; penanggap hanya notifikasi umum untuk gelang yang ia pegang.
export const notificationsFor = (user, notifications, deviceIds) =>
  user.role === 'admin'
    ? notifications
    : notifications.filter((n) => n.audience === 'all' && (!n.device_id || deviceIds.includes(n.device_id)))

// Percakapan yang diikuti pengguna; "belum dibaca" bila ia belum ada di read_by.
export const conversationsFor = (user, conversations) =>
  conversations.filter((c) => c.members.some((m) => m === user.id))

export const isUnread = (conv, userId) => !conv.read_by.includes(userId)
