import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import BirthdayWall from './BirthdayWall';
import { ChevronLeft, ChevronRight, Cake, Sparkles, Star } from 'lucide-react';

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const DAYS_OF_WEEK = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// Fechas de cumpleaños de BTS (Mes 0-indexado: 0 = Enero, 11 = Diciembre)
const BTS_BIRTHDAYS = [
  { month: 1, day: 18, name: 'J-Hope 🐿️' },
  { month: 2, day: 9, name: 'SUGA 🐱' },
  { month: 8, day: 1, name: 'Jungkook 🐰' },
  { month: 8, day: 12, name: 'RM 🐨' },
  { month: 9, day: 13, name: 'Jimin 🐥' },
  { month: 11, day: 4, name: 'Jin 🐹' },
  { month: 11, day: 30, name: 'V 🐯' },
];

export default function CalendarView({ currentUserId }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [profiles, setProfiles] = useState([]);
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('id, username, full_name, birth_date, bias, avatar_url');

    if (data) setProfiles(data);
    setLoading(false);
  };

  // Extrae mes y día sin problemas de zona horaria (formato esperado YYYY-MM-DD)
  const getMemberBirthMonthDay = (birthDate) => {
    if (!birthDate) return null;
    const parts = birthDate.split('-');
    if (parts.length < 3) return null;
    return {
      month: parseInt(parts[1], 10) - 1,
      day: parseInt(parts[2], 10),
    };
  };

  // Filtra los miembros que cumplen en un día específico del mes actual
  const getMembersForDay = (day) => {
    return profiles.filter((p) => {
      const md = getMemberBirthMonthDay(p.birth_date);
      return md && md.month === currentMonth && md.day === day;
    });
  };

  const getBtsForDay = (day) => {
    return BTS_BIRTHDAYS.filter(
      (b) => b.month === currentMonth && b.day === day
    );
  };

  const handlePrevMonth = () => {
    setSelectedMember(null);
    setSelectedDay(null);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedMember(null);
    setSelectedDay(null);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day) => {
    setSelectedDay(day);
    const members = getMembersForDay(day);
    // Si hay un miembro cumpliendo ese día, lo seleccionamos automáticamente para felicitarlo
    setSelectedMember(members.length > 0 ? members[0] : null);
  };

  // Cálculo de días del mes y espacios iniciales
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const dayMembers = selectedDay ? getMembersForDay(selectedDay) : [];
  const dayBts = selectedDay ? getBtsForDay(selectedDay) : [];

  return (
    <div className="space-y-6">
      {/* Cabecera y cuadrícula del calendario */}
      <div className="bg-[#180c2e]/80 border border-purple-700/40 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-fuchsia-400" />
            <h2 className="text-xl font-bold text-white">
              {MONTHS[currentMonth]} {currentYear}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 transition"
              title="Mes anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 transition"
              title="Mes siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Días de la semana */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-purple-300/80 mb-2">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>
        {selectedMember && (
  <BirthdayWall
    recipient={selectedMember}
    currentUserId={session.user.id}
  />
)}
        {/* Celdas del mes */}
        {loading ? (
          <div className="py-16 text-center text-purple-300 text-sm">
            Cargando constelación de cumpleaños...
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2">
            {blanks.map((b) => (
              <div
                key={`blank-${b}`}
                className="h-14 sm:h-16 rounded-2xl bg-[#100621]/30"
              />
            ))}

            {days.map((day) => {
              const members = getMembersForDay(day);
              const bts = getBtsForDay(day);
              const hasArmyBday = members.length > 0;
              const hasBtsBday = bts.length > 0;
              const isSelected = selectedDay === day;
              const isToday =
                day === today.getDate() &&
                currentMonth === today.getMonth() &&
                currentYear === today.getFullYear();

              return (
                <button
                  key={day}
                  onClick={() => handleSelectDay(day)}
                  className={`h-14 sm:h-16 rounded-2xl p-1.5 flex flex-col items-center justify-between border transition relative ${
                    isSelected
                      ? 'bg-purple-600/40 border-fuchsia-400 shadow-lg shadow-fuchsia-950/50'
                      : hasArmyBday
                      ? 'bg-fuchsia-950/40 border-fuchsia-500/50 hover:border-fuchsia-400'
                      : 'bg-[#110722]/80 border-purple-800/30 hover:border-purple-600/60'
                  }`}
                >
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? 'bg-fuchsia-500 text-white w-5 h-5 rounded-full flex items-center justify-center'
                        : 'text-purple-100'
                    }`}
                  >
                    {day}
                  </span>

                  <div className="flex items-center gap-1">
                    {hasArmyBday && (
                      <span className="flex items-center gap-0.5 text-[10px] bg-fuchsia-600/80 text-white px-1.5 py-0.5 rounded-full">
                        <Cake className="w-3 h-3" />
                        {members.length}
                      </span>
                    )}
                    {hasBtsBday && (
                      <Star
                        className="w-3.5 h-3.5 text-amber-300 fill-amber-300"
                        title={bts[0].name}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Detalle del día seleccionado */}
      {selectedDay && (
        <div className="bg-[#180c2e]/70 border border-purple-700/40 rounded-3xl p-5 space-y-4">
          <h3 className="text-base font-bold text-purple-100">
            {selectedDay} de {MONTHS[currentMonth]}
          </h3>

          {dayBts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {dayBts.map((b) => (
                <span
                  key={b.name}
                  className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold px-3 py-1.5 rounded-full"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  ¡Feliz cumpleaños {b.name}!
                </span>
              ))}
            </div>
          )}

          {dayMembers.length === 0 ? (
            <p className="text-sm text-purple-300/70">
              No hay miembros registrados cumpliendo años este día.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-purple-300">
                Selecciona un cumpleañero para leer o dejarle un mensaje:
              </p>
              <div className="flex flex-wrap gap-2.5">
                {dayMembers.map((member) => {
                  const displayName =
                    member.username || member.full_name || 'Miembro ARMY';
                  const active = selectedMember?.id === member.id;
                  return (
                    <button
                      key={member.id}
                      onClick={() => setSelectedMember(member)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-medium transition ${
                        active
                          ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 border-fuchsia-300 text-white'
                          : 'bg-[#110722] border-purple-700/50 text-purple-200 hover:border-fuchsia-400'
                      }`}
                    >
                      <Cake className="w-4 h-4 text-fuchsia-300" />
                      <span>{displayName}</span>
                      {member.bias && (
                        <span className="text-xs opacity-75">
                          ({member.bias})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Muro de felicitaciones del cumpleañero seleccionado */}
      {selectedMember && (
        <BirthdayWall
          recipient={selectedMember}
          currentUserId={currentUserId}
        />
      )}
    </div>
  );
}
