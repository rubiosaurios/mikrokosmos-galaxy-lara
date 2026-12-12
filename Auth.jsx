import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import {
  Sparkles,
  Camera,
  Heart,
  ShieldAlert,
  Phone,
  MapPin,
  Calendar,
  User,
  Mail,
  Lock,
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

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    birth_date: '',
    location: '',
    bias: 'OT7 (Todos)',
    allergies_medical: '',
    emergency_contact: '',
  });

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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (!isRegister) {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });
        if (error) throw error;
      } else {
        // 1. Crear usuario en Auth
        const { data: authData, error: signUpError } =
          await supabase.auth.signUp({
            email: form.email,
            password: form.password,
          });
        if (signUpError) throw signUpError;
        const userId = authData?.user?.id;
        if (!userId) throw new Error('No se pudo obtener el ID de usuario.');

        // 2. Subir foto de perfil si eligió una
        let avatar_url = null;
        if (avatarFile) {
          const fileExt = avatarFile.name.split('.').pop();
          const filePath = `${userId}-${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, avatarFile);

          if (!uploadError) {
            const { data: urlData } = supabase.storage
              .from('avatars')
              .getPublicUrl(filePath);
            avatar_url = urlData.publicUrl;
          }
        }

        // 3. Guardar perfil en la base de datos
        const { error: profileError } = await supabase.from('profiles').insert([
          {
            id: userId,
            full_name: form.full_name,
            phone: form.phone,
            age: calculateAge(form.birth_date),
            birth_date: form.birth_date,
            location: form.location,
            bias: form.bias,
            allergies_medical: form.allergies_medical || 'Ninguna',
            emergency_contact: form.emergency_contact,
            avatar_url,
            role: 'member',
          },
        ]);
        if (profileError) throw profileError;
      }
    } catch (err) {
      setErrorMsg(err.message || 'Ocurrió un error al procesar tu solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#0d071a] via-[#1c0d36] to-[#120824]">
      <div className="w-full max-w-xl bg-[#180c2e]/90 border border-purple-700/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-purple-950/60 backdrop-blur-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-400/30 text-purple-300 mb-3">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-200 via-fuchsia-300 to-indigo-200 bg-clip-text text-transparent">
            Mikrokosmos Galaxy Lara
          </h1>
          <p className="text-purple-300/80 text-sm mt-1">
            {isRegister
              ? 'Únete al directorio oficial de nuestra constelación ARMY'
              : 'Inicia sesión para ver cumpleaños y conectar'}
          </p>
        </div>

        {/* Selector Login / Registro */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#100721] rounded-xl mb-6 border border-purple-800/40">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setErrorMsg('');
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              !isRegister
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setErrorMsg('');
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              isRegister
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            Registrarme
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              {/* Foto de perfil */}
              <div className="flex flex-col items-center mb-4">
                <label className="relative cursor-pointer group">
                  <div className="w-24 h-24 rounded-full bg-purple-900/50 border-2 border-dashed border-purple-400/60 flex items-center justify-center overflow-hidden group-hover:border-fuchsia-400 transition">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Vista previa"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-8 h-8 text-purple-300" />
                    )}
                  </div>
                  <span className="block text-xs text-center text-purple-300 mt-1.5">
                    {avatarPreview ? 'Cambiar foto' : 'Subir foto de perfil'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Nombre y Apellido *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Ej. María Pérez"
                      value={form.full_name}
                      onChange={(e) =>
                        setForm({ ...form, full_name: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Fecha de Nacimiento *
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
                      className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="Ej. 0414-0000000"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Bias de BTS *
                  </label>
                  <div className="relative">
                    <Heart className="w-4 h-4 text-fuchsia-400 absolute left-3 top-3" />
                    <select
                      value={form.bias}
                      onChange={(e) =>
                        setForm({ ...form, bias: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                    >
                      {BTS_MEMBERS.map((member) => (
                        <option key={member} value={member}>
                          {member}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-purple-300 mb-1">
                  Zona / Sector en Lara *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. Barquisimeto Centro, Cabudare, Carora..."
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-950/50 border border-purple-700/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-fuchsia-300">
                  <ShieldAlert className="w-4 h-4" />
                  <span>
                    Datos de Seguridad en Eventos (Privados - Solo Staff)
                  </span>
                </div>
                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Alergias o condiciones médicas
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Alergia a la penicilina, asma, o 'Ninguna'"
                    value={form.allergies_medical}
                    onChange={(e) =>
                      setForm({ ...form, allergies_medical: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-purple-300 mb-1">
                    Contacto de Emergencia (Nombre y Teléfono) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Ana Pérez (Mamá) - 0412-0000000"
                    value={form.emergency_contact}
                    onChange={(e) =>
                      setForm({ ...form, emergency_contact: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                  />
                </div>
              </div>
            </>
          )}

          {/* Correo y Contraseña */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-purple-300 mb-1">
                Correo electrónico *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="army@ejemplo.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-purple-300 mb-1">
                Contraseña *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full pl-9 pr-3 py-2 bg-[#100721] border border-purple-700/50 rounded-xl text-sm focus:outline-none focus:border-fuchsia-400"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white shadow-lg shadow-purple-700/40 transition disabled:opacity-50"
          >
            {loading
              ? 'Conectando con la galaxia...'
              : isRegister
              ? 'Crear mi perfil ARMY'
              : 'Entrar a Mikrokosmos'}
          </button>
        </form>
      </div>
    </div>
  );
}
