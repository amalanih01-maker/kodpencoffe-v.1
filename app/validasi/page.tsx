'use client';

import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Check, 
  X, 
  Trash2, 
  Store, 
  Lock, 
  User,
  ShieldAlert
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';
import { User as UserType } from '@/lib/types';

export default function ValidasiPage() {
  const { 
    users, 
    outlets, 
    currentUser, 
    activeOutletId,
    handleSaveUser, 
    handleToggleUserStatus, 
    handleDeleteUser, 
    showToast 
  } = useKodpen();

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const displayedUsers = activeOutletId === 'ALL'
    ? users
    : users.filter(u => u.role === 'SUPERADMIN' || u.outlet_id === activeOutletId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUserData, setEditUserData] = useState<any>({
    name: '',
    username: '',
    password: '',
    role: 'KASIR',
    outlet_id: 'OUTLET_1',
    active: true
  });

  if (!isSuperadmin) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-md mx-auto my-12 shadow-sm">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4 opacity-80" />
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">Akses Dibatasi</h2>
        <p className="text-slate-500 text-xs">
          Halaman Manajemen Pengguna & Penugasan hanya dapat diakses oleh Superadmin.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setEditUserData({
      name: '',
      username: '',
      password: '',
      role: 'KASIR',
      outlet_id: activeOutletId !== 'ALL' ? activeOutletId : (outlets[0]?.id || 'OUTLET_1'),
      active: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (u: UserType) => {
    setEditUserData({
      id: u.id,
      name: u.name,
      username: u.username,
      password: '',
      role: u.role,
      outlet_id: u.outlet_id || 'OUTLET_1',
      active: u.active
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserData.name || !editUserData.username) {
      showToast('Nama dan username wajib diisi!', 'warning');
      return;
    }
    await handleSaveUser(editUserData);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Manajemen Pengguna & Penugasan Outlet</h3>
            <p className="text-xs text-slate-500 mt-0.5">Kelola akun kasir per cabang, Superadmin, serta status aktif akun</p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah User Baru</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px] tracking-wider">
                <th className="py-3.5 px-5">NAMA LENGKAP</th>
                <th className="py-3.5 px-5">USERNAME</th>
                <th className="py-3.5 px-5">PERAN (ROLE)</th>
                <th className="py-3.5 px-5">PENUGASAN OUTLET</th>
                <th className="py-3.5 px-5">STATUS</th>
                <th className="py-3.5 px-5 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedUsers.map(u => {
                const isCurrent = currentUser?.id === u.id;
                const outlet = outlets.find(o => o.id === u.outlet_id);

                return (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <span>{u.name}</span>
                      {isCurrent && (
                        <span className="ml-1.5 text-indigo-600 font-semibold">(Anda)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-600">{u.username}</td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        u.role === 'SUPERADMIN' 
                          ? 'bg-indigo-100 text-indigo-700' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-medium">
                      {u.role === 'SUPERADMIN' ? (
                        <span className="font-semibold text-indigo-600">Semua Outlet (Akses Penuh)</span>
                      ) : (
                        <span className="text-slate-700">{outlet ? outlet.name : '-'}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u)}
                        disabled={isCurrent}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          u.active 
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        } ${isCurrent ? 'cursor-not-allowed opacity-75' : ''}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${u.active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {u.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(u)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition"
                        >
                          Edit
                        </button>
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editUserData.id ? 'Edit Data User' : 'Tambah Pengguna Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap:</label>
                <input
                  type="text"
                  value={editUserData.name}
                  onChange={(e) => setEditUserData({ ...editUserData, name: e.target.value })}
                  placeholder="Contoh: Siti Rahmawati"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username:</label>
                  <input
                    type="text"
                    value={editUserData.username}
                    onChange={(e) => setEditUserData({ ...editUserData, username: e.target.value })}
                    placeholder="kasir1"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password:</label>
                  <input
                    type="password"
                    value={editUserData.password}
                    onChange={(e) => setEditUserData({ ...editUserData, password: e.target.value })}
                    placeholder={editUserData.id ? '(Kosong jika tidak ubah)' : 'admin123'}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Peran (Role):</label>
                  <select
                    value={editUserData.role}
                    onChange={(e) => setEditUserData({ ...editUserData, role: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="KASIR">KASIR</option>
                    <option value="SUPERADMIN">SUPERADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Penugasan Outlet:</label>
                  <select
                    value={editUserData.outlet_id}
                    disabled={editUserData.role === 'SUPERADMIN'}
                    onChange={(e) => setEditUserData({ ...editUserData, outlet_id: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white disabled:bg-slate-100 disabled:opacity-60"
                  >
                    {outlets.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Simpan User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
