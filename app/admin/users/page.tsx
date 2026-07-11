"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Edit2, Save, X, Plus, Trash2, Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface AdminUser {
  id: string
  username: string
  created_at: string
  updated_at?: string
}

export default function UsersPage() {
  const router = useRouter()
  const { isLoggedIn } = useAuthStore()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState<{ username: string; password: string }>({ username: "", password: "" })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newUser, setNewUser] = useState({ username: "", password: "" })
  const [saving, setSaving] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Delete State
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (isHydrated && !isLoggedIn) {
      router.push("/admin/login")
      return
    }
    if (isHydrated) {
      fetchUsers()
    }
  }, [isHydrated, isLoggedIn, router])

  // Ambil daftar user admin dari API
  async function fetchUsers() {
    try {
      const res = await fetch("/api/admin/users")
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (user: AdminUser) => {
    setEditingId(user.id)
    setEditData({ username: user.username, password: "" })
  }

  const handleSave = async () => {
    if (!editingId || !editData.username) return
    setSaving(true)

    try {
      const body: Record<string, string> = { username: editData.username }
      if (editData.password) body.password = editData.password

      const res = await fetch(`/api/admin/users/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        await fetchUsers()
        setEditingId(null)
        setEditData({ username: "", password: "" })
      } else {
        alert("Gagal menyimpan perubahan")
      }
    } catch (error) {
      console.error("Error updating user:", error)
      alert("Gagal menyimpan perubahan")
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditData({ username: "", password: "" })
  }

  const handleAddUser = async () => {
    if (!newUser.username || !newUser.password) {
      alert("Username dan password harus diisi")
      return
    }

    setSaving(true)

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      })

      if (res.ok) {
        await fetchUsers()
        setNewUser({ username: "", password: "" })
        setShowAddForm(false)
      } else {
        const data = await res.json()
        alert(data.error || "Gagal menambahkan user")
      }
    } catch (error) {
      console.error("Error adding user:", error)
      alert("Gagal menambahkan user")
    } finally {
      setSaving(false)
    }
  }

  // Hapus user admin
  const handleDeleteUser = async () => {
    if (!deleteId) return
    setIsDeleting(true)

    try {
      const res = await fetch(`/api/admin/users/${deleteId}`, { method: "DELETE" })
      if (res.ok) {
        await fetchUsers()
        setDeleteId(null)
      } else {
        const data = await res.json()
        alert(data.error || "Gagal menghapus user")
      }
    } catch (error) {
      console.error("Error deleting user:", error)
      alert("Gagal menghapus user")
    } finally {
      setIsDeleting(false)
    }
  }

  if (!isHydrated || !isLoggedIn) {
    return null
  }

  if (loading) {
    return (
      <section className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </section>
    )
  }

  return (
    <section className="p-4 md:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola User Admin</h1>
          <p className="text-muted-foreground">Data dari database Supabase</p>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="gap-2 bg-gradient-to-r from-primary to-secondary">
          <Plus className="h-4 w-4" />
          Tambah User
        </Button>
      </div>

      {showAddForm && (
        <div className="mb-8 rounded-lg border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Tambah User Baru</h2>
            <button onClick={() => setShowAddForm(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold">Username</label>
              <Input
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="mt-1"
                placeholder="Username"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">Password</label>
              <Input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="mt-1"
                placeholder="Password"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleAddUser} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Tambah
            </Button>
            <Button onClick={() => setShowAddForm(false)} variant="outline">
              Batal
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-gradient-to-r from-teal-600 to-teal-700 text-white">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Username</th>
                <th className="px-4 py-3 text-left font-semibold">Password</th>
                <th className="px-4 py-3 text-left font-semibold">Dibuat</th>
                <th className="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr key={user.id} className={idx % 2 === 0 ? "bg-white" : "bg-muted/30"}>
                  {editingId === user.id ? (
                    <>
                      <td className="px-4 py-3">
                        <Input
                          value={editData.username}
                          onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                          className="h-8"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="password"
                          placeholder="Kosongkan jika tidak diubah"
                          value={editData.password}
                          onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                          className="h-8"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex gap-2 justify-center">
                          <Button onClick={handleSave} size="sm" variant="outline" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                          </Button>
                          <Button onClick={handleCancel} size="sm" variant="outline">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 font-medium">{user.username}</td>
                      <td className="px-4 py-3 text-sm">••••••••</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex gap-2 justify-center">
                          <Button onClick={() => handleEdit(user)} size="sm" variant="outline">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => setDeleteId(user.id)}
                            size="sm"
                            variant="destructive"
                            className="text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="max-w-[400px] text-center">
            <AlertDialogHeader className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <AlertDialogTitle className="text-xl">Hapus User Admin?</AlertDialogTitle>
                <AlertDialogDescription className="text-center">
                    Apakah Anda yakin ingin menghapus user <br/><strong>{users.find(u => u.id === deleteId)?.username}</strong>?
                    <br/>
                    Tindakan ini tidak dapat dibatalkan.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="sm:justify-center gap-2 mt-4">
                <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto border-muted-foreground/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground">
                    Batal
                </AlertDialogCancel>
                <AlertDialogAction 
                    onClick={(e) => {
                        e.preventDefault()
                        handleDeleteUser()
                    }}
                    className="bg-red-600 hover:bg-red-700 w-full sm:w-auto shadow-sm"
                    disabled={isDeleting}
                >
                    {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Ya, Hapus"}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
