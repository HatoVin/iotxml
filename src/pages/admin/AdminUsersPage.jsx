import {
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { UserPlus, Users, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ConfirmDialog from '../../components/ConfirmDialog'
import DataTable from '../../components/data-table/DataTable'
import DataTableFacetedFilter from '../../components/data-table/DataTableFacetedFilter'
import DataTablePagination from '../../components/data-table/DataTablePagination'
import EmptyState from '../../components/EmptyState'
import UserFormDialog from '../../components/users/UserFormDialog'
import { USER_COLUMNS } from '../../components/users/userColumns'
import { ROLE_META, STATUS_META } from '../../components/users/userMeta'
import { useAuth } from '../../context/useAuth'
import { useData } from '../../context/useData'
import { showSaved } from '../../utils/saved'

const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, s]) => ({ value, label: s.label }))
const ROLE_OPTIONS = Object.entries(ROLE_META).map(([value, r]) => ({ value, label: r.label, icon: r.icon }))

// Pengguna: tabel akun, filter Status & Peran, Tambah, Edit, Setujui, Nonaktifkan, Hapus.
export default function AdminUsersPage() {
  const { user } = useAuth()
  const { mode, users, upsertUser, removeUser } = useData()
  const demo = mode === 'demo'
  const [form, setForm] = useState(null) // { mode, target }
  const [deleting, setDeleting] = useState(null)
  const [sorting, setSorting] = useState([])
  const [columnFilters, setColumnFilters] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')

  const table = useReactTable({
    data: users,
    columns: USER_COLUMNS,
    state: { sorting, columnFilters, globalFilter },
    meta: {
      selfId: user.id,
      onEdit: (u) => setForm({ mode: 'edit', target: u }),
      onApprove: (u) => {
        showSaved(upsertUser({ id: u.id, status: 'active' }), `${u.name} disetujui dan kini bisa masuk`)
      },
      onToggle: (u) => {
        const active = u.status === 'active'
        showSaved(upsertUser({ id: u.id, status: active ? 'inactive' : 'active' }), `${u.name} ${active ? 'dinonaktifkan' : 'diaktifkan'}`)
      },
      onDelete: setDeleting,
    },
    getRowId: (u) => u.id,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _id, q) =>
      `${row.original.username} ${row.original.name} ${row.original.email}`.toLowerCase().includes(String(q).toLowerCase().trim()),
    autoResetPageIndex: false,
    // Mode firebase tidak punya username; masuk memakai email.
    initialState: { pagination: { pageSize: 10 }, columnVisibility: { username: demo } },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })
  const filtered = columnFilters.length > 0 || globalFilter

  return (
    <section className="flex h-full min-h-0 flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder={demo ? 'Cari username, nama, email…' : 'Cari nama, email…'}
          aria-label="Cari pengguna"
          className="h-8 w-full sm:w-64"
        />
        <DataTableFacetedFilter column={table.getColumn('status')} title="Status" options={STATUS_OPTIONS} />
        <DataTableFacetedFilter column={table.getColumn('role')} title="Peran" options={ROLE_OPTIONS} />
        {filtered && (
          <Button variant="ghost" size="sm" className="h-8 cursor-pointer" onClick={() => { table.resetColumnFilters(); setGlobalFilter('') }}>
            Reset <X />
          </Button>
        )}
        <div className="ml-auto flex max-w-full flex-wrap justify-end gap-2">
          {demo ? (
            <Button size="sm" className="h-8 cursor-pointer" onClick={() => setForm({ mode: 'add' })}>
              <UserPlus /> Tambah Pengguna
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">Pengguna baru mendaftar sendiri. Tugaskan gelangnya di Gelang & Penugasan.</p>
          )}
        </div>
      </div>
      <DataTable
        table={table}
        empty={<EmptyState icon={Users} title="Tidak ada pengguna">{users.length ? 'Tidak ada yang cocok dengan pencarian atau filter.' : 'Belum ada akun.'}</EmptyState>}
      />
      <DataTablePagination table={table} />

      <UserFormDialog open={form} mode={form?.mode} target={form?.target} selfId={user.id} onClose={() => setForm(null)} />
      <ConfirmDialog
        open={deleting}
        title={`Hapus ${deleting?.name}?`}
        description={[
          demo
            ? 'Akun ini dihapus permanen.'
            : 'Data dan penugasannya dihapus, tetapi ia masih bisa masuk lagi sebagai penanggap tanpa gelang. Untuk menutup aksesnya, pilih Nonaktifkan.',
          deleting?.device_ids.length ? `${deleting.device_ids.length} gelang yang dipegangnya menjadi belum ditugaskan.` : '',
        ].join(' ')}
        onConfirm={() => showSaved(removeUser(deleting.id), `${deleting.name} dihapus`)}
        onClose={() => setDeleting(null)}
      />
    </section>
  )
}
