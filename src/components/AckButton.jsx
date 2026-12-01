// Tombol "Tanggapi" untuk satu kejadian SOS.
export default function AckButton({ eventId, ack }) {
  const saving = ack.savingIds.includes(eventId)

  return (
    <button
      type="button"
      disabled={saving}
      onClick={() => ack.acknowledge(eventId)}
      className="relative z-10 cursor-pointer rounded-lg bg-crit px-3 py-1.5 text-xs font-medium text-white hover:bg-[#a81824] disabled:cursor-wait disabled:opacity-70"
    >
      {saving ? 'Menyimpan' : 'Tanggapi'}
    </button>
  )
}
