import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import {
  Camera,
  Save,
  Heart,
  ShieldAlert,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
} from 'lucide-react';

const BTS_MEMBERS = [
  'Kim Namjoon (RM)',
  'Kim Seokjin (Jin)',
  'Min Yoongi (SUGA)',
  'Jung Hoseok (j-hope)',
  'Park Jimin (Jimin)',
  'Kim Taehyung (V)',
  'Jeon Jungkook (Jungkook)',
  'OT7 (Todos)',
];

export default function ProfileView({ profile, onProfileUpdated }) {
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    birth_date: profile?.birth_date || '',
    location: profile?.location || '',
    bias: profile?.bias || 'OT7 (Todos)',
    allergies_medical: profile?.allergies_medical || '',
    emergency_contact: profile?.emergency_contact || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const calculateAge = (birthDateString) => {
    if (!birthDateString) return null;
    const today = new Date();
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl })
        .eq('id', profile.id);

      if (updateError) throw updateError;
      onProfileUpdated();
    } catch (err) {
      alert('Error al subir la foto: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name,
          phone: form.phone,
          birth_date: form.birth_date,
          age: calculateAge(form.birth_date),
          location: form.location,
          bias: form.bias,
          allergies_medical: form.allergies_medical || 'Ninguna',
          emergency_contact: form.emergency_contact,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) throw error;
      setSavedBanner(true);
      onProfileUpdated();
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      alert('Error al guardar cambios: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#180c2e]/85 border border-purple-700/40 rounded-3xl p-6 sm:p-8 shadow-xl">
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-purple-800/40">
        <label className="relative cursor-pointer group">
          <div className="w-28 h-28 rounded-full bg-purple-900/60 border-2 border-fuchsia-400/60 overflow-hidden flex items-center justify-center shadow-lg shadow-purple-950">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-purple-200">
                {profile?.full_name?.charAt(0)?.toUpperCase() || 'A'}
              </span>
            )}
          </div>
          <div className="absolute bottom-0 right-0 p-2 rounded-full bg-fuchsia-600 text-white shadow-md group-hover:bg-fuchsia-500 transition">
            <Camera className="w-4 h-4" />
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-800/40 border border-purple-600/40 text-xs text-purple-200 mb-2">
            <span>
              {profile?.role === 'admin'
                ? 'Staff Administrador'
                : 'Miembro Mikrokosmos'}
            </span>
            <span>•</span>
            <span>{calculateAge(form.birth_date)} años</span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            {profile?.full_name}
          </h2>
          <p className="text-sm text-fuchsia-300 flex items-center justify-center sm:justify-start gap-1.5 mt-1">
            <Heart className="w-4 h-4 fill-fuchsia-400 text-fuchsia-400" />
            <span>Bias: {form.bias}</span>
          </p>
        </div>
      </div>

      {savedBanner && (
        <div className="mt-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>¡Tus datos de perfil se han actualizado correctamente!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
            />
          </div>

          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Fecha de Nacimiento
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
              <input
                type="date"
                required
                value={form.birth_date}
                onChange={(e) =>
                  setForm({ ...form, birth_date: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2.5 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Teléfono / WhatsApp
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Bias de BTS
            </label>
            <select
              value={form.bias}
              onChange={(e) => setForm({ ...form, bias: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
            >
              {BTS_MEMBERS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-purple-300 mb-1">
            Ubicación en Lara
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-purple-950/50 border border-purple-700/40 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-fuchsia-300">
            <ShieldAlert className="w-4 h-4" />
            <span>
              Información Médica y Emergencia (Solo visible para ti y el Staff)
            </span>
          </div>
          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Alergias / Condiciones médicas
            </label>
            <input
              type="text"
              value={form.allergies_medical}
              onChange={(e) =>
                setForm({ ...form, allergies_medical: e.target.value })
              }
              className="w-full px-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
            />
          </div>
          <div>
            <label className="block text-xs text-purple-300 mb-1">
              Contacto de Emergencia
            </label>
            <input
              type="text"
              required
              value={form.emergency_contact}
              onChange={(e) =>
                setForm({ ...form, emergency_contact: e.target.value })
              }
              className="w-full px-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white shadow-lg shadow-purple-700/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
        </button>
      </form>
    </div>
  );
}
