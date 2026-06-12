import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MentalUPP - Bienestar Universitario" },
      { name: "description", content: "MentalUPP: videollamadas, talleres antiestrés y dashboard académico para estudiantes." },
      { property: "og:title", content: "MentalUPP - Bienestar Universitario" },
      { property: "og:description", content: "Videollamadas, talleres de relajación y rendimiento académico en un solo lugar." },
    ],
  }),
  component: Index,
});

type Taller = {
  titulo: string;
  emoji: string;
  duracion: string;
  descripcion: string;
  videoId: string;
  tips: string[];
};

const talleresGratis: Taller[] = [
  {
    titulo: "Respiración 4-7-8",
    emoji: "🌬️",
    duracion: "7 min",
    descripcion: "Técnica guiada para reducir la ansiedad antes de un examen.",
    videoId: "EGO5m_DBzF8",
    tips: [
      "Siéntate con la espalda recta y la lengua tocando el paladar.",
      "Inhala por la nariz contando hasta 4.",
      "Mantén el aire contando hasta 7.",
      "Exhala lentamente por la boca contando hasta 8.",
      "Repite el ciclo 4 veces, dos veces al día.",
    ],
  },
  {
    titulo: "Meditación guiada",
    emoji: "🧘",
    duracion: "10 min",
    descripcion: "Sesión corta de mindfulness para reenfocar la mente.",
    videoId: "9-IOMXpv7Ys",
    tips: [
      "Busca un lugar tranquilo y silencia notificaciones.",
      "Cierra los ojos y observa tu respiración sin modificarla.",
      "Si aparecen pensamientos, obsérvalos y déjalos pasar.",
      "Reenfoca tu atención en el cuerpo cada vez que te distraigas.",
      "Termina con tres respiraciones profundas antes de abrir los ojos.",
    ],
  },
  {
    titulo: "Pausa activa",
    emoji: "🤸",
    duracion: "8 min",
    descripcion: "Estiramientos suaves para liberar tensión muscular.",
    videoId: "gwDZRjdBnRo",
    tips: [
      "Levántate cada 50 minutos de estudio.",
      "Rota cuello suavemente: 5 veces a cada lado.",
      "Estira brazos hacia el techo y mantén 15 segundos.",
      "Haz círculos con los hombros hacia atrás 10 veces.",
      "Camina 1-2 minutos para reactivar la circulación.",
    ],
  },
  {
    titulo: "Journaling express",
    emoji: "📓",
    duracion: "3 min",
    descripcion: "Escritura terapéutica de gratitud para ordenar pensamientos.",
    videoId: "tXi99Ud_RdQ",
    tips: [
      "Toma papel y lápiz, evita el celular.",
      "Escribe sin filtro durante 5 minutos lo que sientes.",
      "Responde: ¿Qué me preocupa hoy? ¿Por qué?",
      "Anota 3 cosas por las que estás agradecido.",
      "Cierra con una intención positiva para mañana.",
    ],
  },
];

const talleresPremium: Taller[] = [
  {
    titulo: "Relajación muscular progresiva",
    emoji: "💆",
    duracion: "19 min",
    descripcion: "Sesión profunda guiada por un especialista.",
    videoId: "BIPy2P6_r-g",
    tips: [
      "Acuéstate boca arriba en un lugar cómodo.",
      "Tensa cada grupo muscular 5 segundos y libera 10.",
      "Avanza desde los pies hasta la frente.",
      "Respira lento y profundo durante toda la sesión.",
      "Termina permaneciendo en calma 2 minutos.",
    ],
  },
  {
    titulo: "Hipnoterapia para el sueño",
    emoji: "🌙",
    duracion: "3 h",
    descripcion: "Sesión nocturna extendida para dormir profundo toda la noche.",
    videoId: "DODNARbA4zc",
    tips: [
      "Usa audífonos y baja la luz del cuarto.",
      "Evita pantallas 30 minutos antes.",
      "Acuéstate boca arriba con manos a los costados.",
      "Sigue la voz sin esforzarte por entender cada palabra.",
      "Permítete dormirte si tu cuerpo lo pide.",
    ],
  },
  {
    titulo: "Manejo avanzado de ansiedad",
    emoji: "🧠",
    duracion: "27 min",
    descripcion: "Charla profesional con claves para entender y reducir la ansiedad.",
    videoId: "vfQC4j0KIqk",
    tips: [
      "Identifica el disparador: ¿qué situación la provoca?",
      "Aplica respiración diafragmática durante 2 minutos.",
      "Cuestiona el pensamiento: ¿es un hecho o una interpretación?",
      "Reemplázalo por una afirmación realista y útil.",
      "Registra el episodio en tu bitácora para revisar con tu psicólogo.",
    ],
  },
];

function Index() {
  const videoEstudiantesRef = useRef<HTMLVideoElement>(null);
  const videoPsicologoRef = useRef<HTMLVideoElement>(null);
  const [estadoEstudiante, setEstadoEstudiante] = useState("Desconectado");
  const [estadoPsicologo, setEstadoPsicologo] = useState("Sin solicitud");
  const [tallerActivo, setTallerActivo] = useState<Taller | null>(null);


  const activarCamara = async (ref: React.RefObject<HTMLVideoElement | null>) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (ref.current) ref.current.srcObject = stream;
    } catch {
      alert("No fue posible acceder a la cámara.");
    }
  };

  const buscarEstudiante = () => {
    setEstadoEstudiante("Buscando estudiante disponible...");
    setTimeout(() => setEstadoEstudiante("Estudiante encontrado. Conectando..."), 2500);
  };

  const buscarPsicologo = () => {
    setEstadoPsicologo("Buscando psicólogo disponible...");
    setTimeout(() => setEstadoPsicologo("Psicólogo encontrado. Videollamada lista."), 2500);
  };

  // Dashboard académico editable (hasta 4 notas por ramo)
  type Ramo = { nombre: string; notas: (number | null)[]; asistencia: number };
  const promedioRamo = (r: Ramo) => {
    const vals = r.notas.filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const calcEstado = (r: Ramo) => {
    const prom = promedioRamo(r);
    if (prom === 0) return "Sin notas";
    if (prom < 4 || r.asistencia < 75) return "En riesgo";
    if (prom >= 5.5 && r.asistencia >= 85) return "Excelente";
    return "Estable";
  };
  const [ramos, setRamos] = useState<Ramo[]>([
    { nombre: "Cálculo II", notas: [5.5, 6.0, 5.9, null], asistencia: 92 },
    { nombre: "Programación", notas: [6.5, 6.3, null, null], asistencia: 88 },
    { nombre: "Física", notas: [3.8, 4.5, 4.0, null], asistencia: 71 },
    { nombre: "Inglés", notas: [5.0, 5.2, null, null], asistencia: 95 },
  ]);
  const [nuevoRamo, setNuevoRamo] = useState("");

  const actualizarNota = (i: number, idx: number, valor: string) => {
    setRamos((prev) => {
      const next = [...prev];
      const notas = [...next[i].notas];
      if (valor === "") {
        notas[idx] = null;
      } else {
        const num = Number(valor);
        if (Number.isNaN(num)) return prev;
        notas[idx] = Math.min(7, Math.max(1, num));
      }
      next[i] = { ...next[i], notas };
      return next;
    });
  };

  const actualizarRamo = (i: number, campo: "asistencia" | "nombre", valor: string) => {
    setRamos((prev) => {
      const next = [...prev];
      if (campo === "nombre") {
        next[i] = { ...next[i], nombre: valor };
      } else {
        const num = Number(valor);
        if (Number.isNaN(num)) return prev;
        next[i] = { ...next[i], asistencia: Math.min(100, Math.max(0, num)) };
      }
      return next;
    });
  };

  const eliminarRamo = (i: number) => setRamos((prev) => prev.filter((_, idx) => idx !== i));
  const agregarRamo = () => {
    const nombre = nuevoRamo.trim().slice(0, 40);
    if (!nombre) return;
    setRamos((prev) => [...prev, { nombre, notas: [null, null, null, null], asistencia: 80 }]);
    setNuevoRamo("");
  };

  const ramosConNotas = ramos.filter((r) => promedioRamo(r) > 0);
  const promedio = ramosConNotas.length
    ? (ramosConNotas.reduce((a, r) => a + promedioRamo(r), 0) / ramosConNotas.length).toFixed(2)
    : "0.00";
  const asistenciaProm = ramos.length ? Math.round(ramos.reduce((a, r) => a + r.asistencia, 0) / ramos.length) : 0;



  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 font-sans text-slate-800">
      <header className="bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white py-16 px-6 text-center shadow-lg">
        <h1 className="text-5xl font-extrabold tracking-tight">MentalUPP</h1>
        <p className="mt-3 text-lg opacity-90">Bienestar universitario, teleorientación y rendimiento académico</p>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-10">
        {/* Comparador de planes */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl p-6 shadow border-2 border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Plan Gratuito</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Para todos los universitarios</h2>
            <ul className="space-y-1 text-sm text-slate-600">
              <li>✅ Videollamadas entre estudiantes</li>
              <li>✅ Talleres básicos antiestrés</li>
              <li>✅ Apoyo entre pares</li>
              <li>❌ Sesiones con psicólogo</li>
              <li>❌ Dashboard académico</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 shadow border-2 border-amber-300 relative">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">⭐ Plan Premium</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Acompañamiento profesional</h2>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>✅ Todo lo del plan gratuito</li>
              <li>✅ Videollamadas con psicólogos</li>
              <li>✅ Talleres avanzados de relajación</li>
              <li>✅ Dashboard de rendimiento académico</li>
              <li>✅ Seguimiento personalizado</li>
            </ul>
            <p className="mt-3 text-sm font-semibold text-amber-700">Desde $15.000 CLP / sesión</p>
          </div>
        </section>

        {/* ====== ZONA GRATUITA ====== */}
        <section className="bg-white rounded-3xl p-6 shadow-md border-l-8 border-green-400">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h2 className="text-2xl font-bold text-green-700">🟢 Zona Gratuita</h2>
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase">Sin costo</span>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Videollamada estudiantes */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
              <h3 className="text-lg font-semibold mb-1">🎓 Videollamada entre Estudiantes</h3>
              <p className="text-sm text-slate-600 mb-3">Conecta con otros universitarios para conversar y apoyarte entre pares.</p>
              <video ref={videoEstudiantesRef} autoPlay muted playsInline className="w-full aspect-video bg-black rounded-lg" />
              <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={() => activarCamara(videoEstudiantesRef)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  Activar cámara
                </button>
                <button onClick={buscarEstudiante} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  Buscar estudiante
                </button>
              </div>
              <p className="mt-3 text-sm"><b>Estado:</b> {estadoEstudiante}</p>
            </div>

            {/* Talleres antiestrés gratis */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
              <h3 className="text-lg font-semibold mb-1">🧘 Talleres antiestrés</h3>
              <p className="text-sm text-slate-600 mb-3">Relajaciones cortas y guiadas para tu día a día.</p>
              <div className="space-y-2">
                {talleresGratis.map((t) => (
                  <div key={t.titulo} className="bg-white rounded-lg p-3 border border-slate-200 flex items-start gap-3">
                    <div className="text-2xl">{t.emoji}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm">{t.titulo}</h4>
                        <span className="text-xs text-slate-500">{t.duracion}</span>
                      </div>
                      <p className="text-xs text-slate-600">{t.descripcion}</p>
                    </div>
                    <button onClick={() => setTallerActivo(t)} className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded-md">Iniciar</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ====== ZONA PREMIUM ====== */}
        <section className="bg-gradient-to-br from-amber-50 via-white to-orange-50 rounded-3xl p-6 shadow-md border-l-8 border-amber-400">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h2 className="text-2xl font-bold text-amber-700">⭐ Zona Premium</h2>
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">Requiere suscripción</span>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Videollamada psicólogo */}
            <div className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm">
              <h3 className="text-lg font-semibold mb-1">🧠 Videollamada con Psicólogo</h3>
              <p className="text-sm text-slate-600 mb-3">Orientación profesional inmediata con especialistas.</p>
              <video ref={videoPsicologoRef} autoPlay muted playsInline className="w-full aspect-video bg-black rounded-lg" />
              <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={() => activarCamara(videoPsicologoRef)} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  Activar cámara
                </button>
                <button onClick={buscarPsicologo} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  Buscar psicólogo
                </button>
              </div>
              <p className="mt-3 text-sm"><b>Estado:</b> {estadoPsicologo}</p>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="bg-amber-50 rounded-lg p-2">
                  <div className="text-xs text-slate-500">Tarifa</div>
                  <div className="font-semibold">$15.000 - $20.000 CLP</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-2">
                  <div className="text-xs text-slate-500">Calificación</div>
                  <div className="font-semibold">⭐⭐⭐⭐⭐</div>
                </div>
              </div>
            </div>

            {/* Talleres premium */}
            <div className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm">
              <h3 className="text-lg font-semibold mb-1">💆 Talleres avanzados de relajación</h3>
              <p className="text-sm text-slate-600 mb-3">Sesiones largas y personalizadas con profesionales.</p>
              <div className="space-y-2">
                {talleresPremium.map((t) => (
                  <div key={t.titulo} className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-3 border border-amber-200 flex items-start gap-3">
                    <div className="text-2xl">{t.emoji}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm">{t.titulo}</h4>
                        <span className="text-xs text-slate-500">{t.duracion}</span>
                      </div>
                      <p className="text-xs text-slate-600">{t.descripcion}</p>
                    </div>
                    <button onClick={() => setTallerActivo(t)} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 text-white text-xs px-3 py-1 rounded-md font-medium">Iniciar</button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dashboard académico */}
          <div className="mt-6 bg-white rounded-2xl p-5 border border-amber-200 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <h3 className="text-lg font-semibold">📊 Dashboard de rendimiento académico</h3>
              <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs font-bold">Exclusivo Premium</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl p-4">
                <div className="text-xs opacity-80">Promedio general</div>
                <div className="text-2xl font-bold">{promedio}</div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl p-4">
                <div className="text-xs opacity-80">Asistencia</div>
                <div className="text-2xl font-bold">{asistenciaProm}%</div>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-xl p-4">
                <div className="text-xs opacity-80">Ramos activos</div>
                <div className="text-2xl font-bold">{ramos.length}</div>
              </div>
              <div className="bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-xl p-4">
                <div className="text-xs opacity-80">En riesgo</div>
                <div className="text-2xl font-bold">{ramos.filter(r => calcEstado(r) === "En riesgo").length}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="text-left p-2 rounded-l-lg">Ramo</th>
                    <th className="text-left p-2">Notas (hasta 4)</th>
                    <th className="text-left p-2 w-20">Promedio</th>
                    <th className="text-left p-2 w-32">Asistencia</th>
                    <th className="text-left p-2">Estado</th>
                    <th className="text-left p-2 rounded-r-lg w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {ramos.map((r, i) => {
                    const estado = calcEstado(r);
                    const prom = promedioRamo(r);
                    return (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="p-2">
                          <input
                            value={r.nombre}
                            onChange={(e) => actualizarRamo(i, "nombre", e.target.value)}
                            maxLength={40}
                            className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-400 focus:outline-none font-medium px-1 py-0.5"
                          />
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1 flex-wrap">
                            {r.notas.map((n, idx) => (
                              <input
                                key={idx}
                                type="number"
                                min={1}
                                max={7}
                                step={0.1}
                                placeholder={`N${idx + 1}`}
                                value={n ?? ""}
                                onChange={(e) => actualizarNota(i, idx, e.target.value)}
                                className={`w-14 border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-400 ${
                                  n === null ? "text-slate-400" : n >= 4 ? "text-emerald-600 font-semibold" : "text-rose-600 font-semibold"
                                }`}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="p-2">
                          <span className={`font-bold text-base ${prom === 0 ? "text-slate-400" : prom >= 4 ? "text-emerald-600" : "text-rose-600"}`}>
                            {prom === 0 ? "—" : prom.toFixed(2)}
                          </span>
                        </td>

                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={r.asistencia}
                              onChange={(e) => actualizarRamo(i, "asistencia", e.target.value)}
                              className="w-16 border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-400"
                            />
                            <div className="flex-1 bg-slate-200 rounded-full h-2 min-w-[40px] max-w-[80px]">
                              <div
                                className={`h-2 rounded-full transition-all ${r.asistencia >= 80 ? "bg-emerald-500" : "bg-amber-500"}`}
                                style={{ width: `${r.asistencia}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            estado === "Excelente" ? "bg-emerald-100 text-emerald-700" :
                            estado === "En riesgo" ? "bg-rose-100 text-rose-700" :
                            estado === "Sin notas" ? "bg-slate-100 text-slate-500" :
                            "bg-blue-100 text-blue-700"
                          }`}>

                            {estado}
                          </span>
                        </td>
                        <td className="p-2 text-right">
                          <button
                            onClick={() => eliminarRamo(i)}
                            className="text-rose-500 hover:text-rose-700 text-lg leading-none"
                            title="Eliminar ramo"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex gap-2 flex-wrap">
              <input
                value={nuevoRamo}
                onChange={(e) => setNuevoRamo(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && agregarRamo()}
                placeholder="Nombre del nuevo ramo"
                maxLength={40}
                className="flex-1 min-w-[180px] border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
              />
              <button
                onClick={agregarRamo}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                + Agregar ramo
              </button>
            </div>


            <div className="mt-4 p-3 bg-indigo-50 border-l-4 border-indigo-400 rounded">
              <p className="text-sm text-indigo-900">
                <b>💡 Recomendación:</b> Tu promedio en Física está bajo y la asistencia es del 71%. Te sugerimos reservar una sesión con un psicólogo y un taller de manejo de ansiedad.
              </p>
            </div>
          </div>
        </section>

        {/* QR de acceso */}
        <QRSection />

        <footer className="text-center text-xs text-slate-500 py-6">
          © {new Date().getFullYear()} MentalUPP — Cuidando tu bienestar universitario.
        </footer>

      </main>

      {tallerActivo && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setTallerActivo(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full my-8 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between p-5 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{tallerActivo.emoji}</span>
                  <h3 className="text-xl font-bold">{tallerActivo.titulo}</h3>
                </div>
                <p className="text-sm text-slate-600 mt-1">{tallerActivo.descripcion} · {tallerActivo.duracion}</p>
              </div>
              <button
                onClick={() => setTallerActivo(null)}
                className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${tallerActivo.videoId}?autoplay=1&rel=0`}
                title={tallerActivo.titulo}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-5">
              <h4 className="font-semibold text-slate-800 mb-2">💡 Tips para esta práctica</h4>
              <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                {tallerActivo.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ol>
              <button
                onClick={() => setTallerActivo(null)}
                className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium"
              >
                Terminar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QRSection() {
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      alert("Enlace copiado");
    } catch {
      // ignore
    }
  };

  return (
    <section className="bg-white rounded-3xl p-6 shadow-md border-l-8 border-indigo-400">
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h2 className="text-2xl font-bold text-indigo-700 mb-2">📱 Acceso rápido con QR</h2>
          <p className="text-sm text-slate-600 mb-3">
            Escanea este código con la cámara de tu celular para abrir MentalUPP al instante. Compártelo con tus compañeros de universidad.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 break-all">
            {url || "Cargando enlace…"}
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <button
              onClick={copiar}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Copiar enlace
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Abrir en nueva pestaña
            </a>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-indigo-200">
            {url ? (
              <QRCodeSVG
                value={url}
                size={220}
                level="H"
                marginSize={2}
                fgColor="#4338ca"
              />
            ) : (
              <div className="w-[220px] h-[220px] bg-slate-100 animate-pulse rounded" />
            )}
            <p className="text-center text-xs text-slate-500 mt-2 font-semibold">MentalUPP</p>
          </div>
        </div>
      </div>
    </section>
  );
}

