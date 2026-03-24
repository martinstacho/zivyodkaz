"use client"

import { useState, useEffect, useRef } from "react"
import { MapPin, ChevronDown, ChevronUp, X, Play, Moon, Sun, Heart, ChevronLeft, ChevronRight } from "lucide-react"

// ─── DUMMY DATA ───────────────────────────────────────────────────────────────
const profile = {
  firstName: "Jozef",
  lastName: "Novák",
  maidenName: null,
  birthDate: "12. marca 1945",
  deathDate: "8. januára 2025",
  birthPlace: "Trenčín",
  deathPlace: "Bratislava",
  coverPhotoUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=80",
  profilePhotoUrl: "/jozef-novak.png",
  biography: `Jozef Novák sa narodil 12. marca 1945 v Trenčíne ako tretí syn remeselníka Štefana Nováka a jeho manželky Márie. Vyrastal v skromnej, ale láskyplnej rodine, kde sa naučil hodnote tvrdej práce a čestnosti.

Po vyštudovaní strojárskej priemyslovky nastúpil do závodu v Bratislave, kde strávil celý svoj pracovný život. Bol uznávaným odborníkom — kolegovia ho mali radi pre jeho pokojnú povahu a ochotu vždy pomôcť.

V roku 1971 sa oženil s Máriou Kováčovou. Spoločne vychovali dve deti — Petra a Evu. Bol vynikajúci otec a neskôr milujúci starý otec šiestich vnúčat, ktorým venoval každú voľnú chvíľu.

Miloval prírodu, dlhé vychádzky v lesoch Malých Karpát a pestovanie zeleniny v záhrade. V dôchodku si obľúbil šach a dlhé večerné rozhovory s priateľmi pri šálke čaju.

Odišiel pokojne, obklopený svojou rodinou, zanechajúc za sebou bohatý odkaz lásky, poctivosti a ľudskosti.`,
  videoUrl: "https://www.youtube.com/watch?v=sSi4BXMM7gM",
  gpsLat: 49.0691,
  gpsLng: 18.9218,
  cemeteryName: "Martinský národný cintorín, Martin",
  photos: [
    { id: 1, url: "https://picsum.photos/seed/family85/600/600", caption: "S rodinou, Vianoce 1985" },
    { id: 2, url: "https://picsum.photos/seed/mountains92/600/600", caption: "Malé Karpaty, 1992" },
    { id: 3, url: "https://picsum.photos/seed/garden18/600/600", caption: "V záhrade, leto 2018" },
    { id: 4, url: "https://picsum.photos/seed/grandkids23/600/600", caption: "S vnúčatami, 2023" },
  ],
  condolences: [
    {
      id: 1,
      name: "Eva Kováčová",
      message: "Strýko Jozef bol pre nás vždy oporou. Nikdy nezabudneme na jeho múdre rady a teplý smiech. Nech odpočíva v pokoji.",
      date: "10. januára 2025",
    },
    {
      id: 2,
      name: "Martin Horváth",
      message: "Pracoval som s Jozefom dvadsať rokov. Bol to čestný, spoľahlivý človek, aký sa dnes ťažko hľadá. Česť jeho pamiatke.",
      date: "12. januára 2025",
    },
  ],
}

function getYoutubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
  return match ? match[1] : null
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function ProfilZosnuleho() {
  const [darkMode, setDarkMode] = useState(false)
  const [bioExpanded, setBioExpanded] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [profilePhotoOpen, setProfilePhotoOpen] = useState(false)
  const [showAllPhotos, setShowAllPhotos] = useState(false)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [form, setForm] = useState({ name: "", message: "" })
  const [submitted, setSubmitted] = useState(false)
  const touchStartX = useRef<number | null>(null)

  // ── Theme tokens
  const bg = darkMode ? "bg-[#111111]" : "bg-white"
  const text = darkMode ? "text-[#F0F0F0]" : "text-[#111111]"
  const textMuted = darkMode ? "text-[#AAAAAA]" : "text-[#555555]"
  const cardBg = darkMode ? "bg-[#1E1E1E]" : "bg-[#F5F5F5]"
  const border = darkMode ? "border-[#2E2E2E]" : "border-[#E8E8E8]"
  const inputCls = darkMode
    ? "bg-[#2A2A2A] border-[#444] text-[#F0F0F0] placeholder-[#666]"
    : "bg-white border-[#DDDDDD] text-[#111111] placeholder-[#AAAAAA]"
  const btnPrimary = darkMode ? "bg-[#EEEEEE] text-[#111111]" : "bg-[#1A1A1A] text-white"

  // ── Bio
  const BIO_PREVIEW = 380
  const needsExpand = profile.biography.length > BIO_PREVIEW
  const shownBio = bioExpanded || !needsExpand
    ? profile.biography
    : profile.biography.slice(0, BIO_PREVIEW) + "…"

  const shownPhotos = showAllPhotos ? profile.photos : profile.photos.slice(0, 6)
  const ytId = getYoutubeId(profile.videoUrl)

  // ── Lightbox helpers
  const openLightbox = (index: number) => setLightboxIndex(index)
  const closeLightbox = () => setLightboxIndex(null)
  const prevPhoto = () => setLightboxIndex((i) => (i === null ? null : (i - 1 + profile.photos.length) % profile.photos.length))
  const nextPhoto = () => setLightboxIndex((i) => (i === null ? null : (i + 1) % profile.photos.length))

  // ── Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevPhoto()
      if (e.key === "ArrowRight") nextPhoto()
      if (e.key === "Escape") closeLightbox()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [lightboxIndex])

  // ── Touch swipe for lightbox
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 50) dx < 0 ? nextPhoto() : prevPhoto()
    touchStartX.current = null
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.name.trim() && form.message.trim()) setSubmitted(true)
  }

  const currentPhoto = lightboxIndex !== null ? profile.photos[lightboxIndex] : null

  return (
    <div className={`min-h-screen ${bg} ${text} transition-colors duration-300`} style={{ fontFamily: "system-ui, sans-serif" }}>

      {/* ── Dark Mode Toggle ─────────────────────────────── */}
      <div className="fixed top-3 right-3 z-40">
        <button
          onClick={() => setDarkMode(!darkMode)}
          aria-label="Prepnúť tmavý režim"
          className={`w-11 h-11 rounded-full flex items-center justify-center shadow-md border ${border} ${darkMode ? "bg-[#2A2A2A] text-yellow-400" : "bg-white text-gray-600"}`}
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>

      {/* ── COVER PHOTO ──────────────────────────────────── */}
      <div className="relative w-full overflow-hidden" style={{ height: 210 }}>
        <img
          src={profile.coverPhotoUrl}
          alt="Cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* ── PROFILE HEADER ───────────────────────────────── */}
      <div className={`px-4 pb-5 border-b ${border}`} style={{ position: "relative", zIndex: 1 }}>
        {/* Profilovka — klikateľná, otvára fullscreen */}
        <div style={{ marginTop: -48 }} className="mb-3">
          <button
            onClick={() => setProfilePhotoOpen(true)}
            className="rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
            aria-label="Zobraziť profilovú fotku"
          >
            <img
              src={profile.profilePhotoUrl}
              alt={`${profile.firstName} ${profile.lastName}`}
              className="rounded-full object-cover shadow-lg"
              style={{ width: 88, height: 88, border: "4px solid white", objectPosition: "42% 12%" }}
            />
          </button>
        </div>

        {/* Meno */}
        <h1
          className={`text-[23px] font-bold leading-tight ${text}`}
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          {profile.firstName} {profile.lastName}
        </h1>
        {profile.maidenName && (
          <p className={`text-[14px] ${textMuted} mt-0.5`}>rod. {profile.maidenName}</p>
        )}

        {/* Dátumy + mestá — symbol je oddelený, mesto sa zarovná pod text dátumu */}
        <div className="flex gap-6 mt-2">
          <div className="flex gap-1.5">
            <span className={`text-[15px] ${textMuted} leading-[1.6]`}>✦</span>
            <div>
              <p className={`text-[15px] ${textMuted}`}>{profile.birthDate}</p>
              {profile.birthPlace && (
                <p className={`text-[15px] ${textMuted}`}>{profile.birthPlace}</p>
              )}
            </div>
          </div>
          <div className="flex gap-1.5">
            <span className={`text-[15px] ${textMuted} leading-[1.6]`}>†</span>
            <div>
              <p className={`text-[15px] ${textMuted}`}>{profile.deathDate}</p>
              {profile.deathPlace && (
                <p className={`text-[15px] ${textMuted}`}>{profile.deathPlace}</p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ── BIOGRAPHY ────────────────────────────────────── */}
      <section className={`px-4 py-6 border-b ${border}`}>
        <h2 className={`text-[18px] font-semibold mb-3 ${text}`} style={{ fontFamily: "Georgia, serif" }}>
          Životopis
        </h2>
        <p className={`text-[17px] leading-[1.75] ${text} whitespace-pre-line`}>
          {shownBio}
        </p>
        {needsExpand && (
          <button
            onClick={() => setBioExpanded(!bioExpanded)}
            className={`mt-3 flex items-center gap-1 text-[15px] font-medium underline underline-offset-2 ${textMuted}`}
          >
            {bioExpanded
              ? <><ChevronUp size={17} />Zobraziť menej</>
              : <><ChevronDown size={17} />Čítať viac</>}
          </button>
        )}
      </section>

      {/* ── GALLERY ──────────────────────────────────────── */}
      {profile.photos.length > 0 && (
        <section className={`px-4 py-6 border-b ${border}`}>
          <h2 className={`text-[18px] font-semibold mb-3 ${text}`} style={{ fontFamily: "Georgia, serif" }}>
            Galéria
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {shownPhotos.map((photo, index) => (
              <button
                key={photo.id}
                onClick={() => openLightbox(index)}
                className="aspect-square overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </button>
            ))}
          </div>
          {profile.photos.length > 6 && (
            <button
              onClick={() => setShowAllPhotos(!showAllPhotos)}
              className={`mt-3 w-full py-3 text-[16px] font-medium rounded-xl border ${border} ${text}`}
            >
              {showAllPhotos ? "Zobraziť menej" : `Zobraziť všetky (${profile.photos.length})`}
            </button>
          )}
        </section>
      )}

      {/* ── VIDEO ────────────────────────────────────────── */}
      {ytId && (
        <section className={`px-4 py-6 border-b ${border}`}>
          <h2 className={`text-[18px] font-semibold mb-3 ${text}`} style={{ fontFamily: "Georgia, serif" }}>
            Video
          </h2>
          <div className="relative overflow-hidden rounded-xl bg-black" style={{ aspectRatio: "16/9" }}>
            {!videoLoaded ? (
              <button
                onClick={() => setVideoLoaded(true)}
                className="w-full h-full flex flex-col items-center justify-center gap-3"
                style={{ background: "#1a1a1a" }}
              >
                <div
                  className="rounded-full flex items-center justify-center"
                  style={{ width: 64, height: 64, background: "rgba(255,255,255,0.15)" }}
                >
                  <Play size={30} color="white" style={{ marginLeft: 4 }} />
                </div>
                <span className="text-[14px]" style={{ color: "#AAAAAA" }}>
                  Kliknite pre prehranie videa
                </span>
              </button>
            ) : (
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                className="w-full h-full"
                allow="autoplay; fullscreen"
                frameBorder="0"
                title="Spomienka"
              />
            )}
          </div>
        </section>
      )}

      {/* ── GPS NAVIGATION ───────────────────────────────── */}
      {profile.gpsLat && profile.gpsLng && (
        <section className={`px-4 py-6 border-b ${border}`}>
          <a
            href={`https://maps.google.com/?q=${profile.gpsLat},${profile.gpsLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-4 w-full rounded-xl border ${border} ${cardBg} px-5`}
            style={{ minHeight: 72, textDecoration: "none" }}
          >
            <MapPin size={26} color="#E53535" className="flex-shrink-0" />
            <div>
              <p className={`text-[17px] font-semibold ${text}`}>Navigovať k hrobu</p>
              {profile.cemeteryName && (
                <p className={`text-[13px] ${textMuted} mt-0.5`}>{profile.cemeteryName}</p>
              )}
            </div>
          </a>
        </section>
      )}

      {/* ── CONDOLENCES ──────────────────────────────────── */}
      <section className="px-4 py-6">
        <h2 className={`text-[18px] font-semibold mb-4 ${text}`} style={{ fontFamily: "Georgia, serif" }}>
          Kondolencie ({profile.condolences.length})
        </h2>
        <div className="space-y-3 mb-8">
          {profile.condolences.map((c) => (
            <div key={c.id} className={`p-4 rounded-xl ${cardBg}`}>
              <p className={`text-[15px] font-semibold ${text}`}>{c.name}</p>
              <p className={`text-[16px] leading-[1.65] mt-1 ${text}`}>{c.message}</p>
              <p className={`text-[13px] ${textMuted} mt-2`}>{c.date}</p>
            </div>
          ))}
        </div>

        <div className={`pt-6 border-t ${border}`}>
          <h3 className={`text-[17px] font-semibold mb-4 ${text}`} style={{ fontFamily: "Georgia, serif" }}>
            Zanechať kondolenciu
          </h3>
          {submitted ? (
            <div
              className="rounded-xl p-5 text-center"
              style={{
                background: darkMode ? "rgba(34,197,94,0.1)" : "#F0FBF4",
                border: `1px solid ${darkMode ? "#2d6a4f" : "#BBF7D0"}`,
              }}
            >
              <Heart size={26} className="mx-auto mb-2" style={{ color: "#22c55e" }} />
              <p className="text-[16px] font-semibold" style={{ color: darkMode ? "#86efac" : "#166534" }}>
                Ďakujeme za váš odkaz.
              </p>
              <p className="text-[14px] mt-1" style={{ color: darkMode ? "#4ade80" : "#15803d" }}>
                Kondolencia čaká na schválenie rodinou.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={`block text-[15px] font-medium mb-1.5 ${text}`}>
                  Vaše meno <span style={{ color: "#E53535" }}>*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Meno a priezvisko"
                  required
                  className={`w-full px-4 py-3 rounded-xl border text-[16px] outline-none transition-shadow focus:ring-2 focus:ring-gray-300 ${inputCls}`}
                />
              </div>
              <div>
                <label className={`block text-[15px] font-medium mb-1.5 ${text}`}>
                  Vaša správa <span style={{ color: "#E53535" }}>*</span>
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value.slice(0, 500) })}
                  placeholder="Napíšte pár slov na rozlúčku…"
                  rows={4}
                  required
                  className={`w-full px-4 py-3 rounded-xl border text-[16px] outline-none resize-none transition-shadow focus:ring-2 focus:ring-gray-300 ${inputCls}`}
                />
                <p className={`text-[13px] text-right mt-1 ${textMuted}`}>
                  {form.message.length} / 500
                </p>
              </div>
              <button
                type="submit"
                className={`w-full py-4 rounded-xl text-[18px] font-semibold transition-opacity hover:opacity-90 active:opacity-80 ${btnPrimary}`}
              >
                Odoslať kondolenciu
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer className={`px-4 py-5 border-t ${border} text-center`}>
        <p className={`text-[13px] ${textMuted}`}>
          Digitálny pamätník ·{" "}
          <a href="https://www.zivyodkaz.sk" className={`underline ${textMuted}`}>
            zivyodkaz.sk
          </a>
        </p>
      </footer>

      {/* ── LIGHTBOX s prev/next ──────────────────────────── */}
      {currentPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.93)" }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Zavrieť */}
          <button
            className="absolute top-4 right-4 p-2 text-white z-10"
            onClick={closeLightbox}
            aria-label="Zavrieť"
          >
            <X size={32} />
          </button>

          {/* Počítadlo */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white text-[14px] opacity-70">
            {lightboxIndex! + 1} / {profile.photos.length}
          </div>

          {/* Šípka doľava */}
          <button
            className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-white z-10"
            onClick={prevPhoto}
            aria-label="Predchádzajúca fotka"
            style={{ background: "rgba(0,0,0,0.4)", borderRadius: "50%" }}
          >
            <ChevronLeft size={28} />
          </button>

          {/* Fotka — vycentrovaná, šípky sú absolute a neovplyvňujú layout */}
          <div className="flex flex-col items-center justify-center w-full">
            <img
              src={currentPhoto.url}
              alt={currentPhoto.caption}
              className="rounded-xl object-contain"
              style={{ maxWidth: "calc(100vw - 96px)", maxHeight: "75vh" }}
            />
            {currentPhoto.caption && (
              <p className="text-white text-center mt-3 text-[15px] opacity-90 px-16">
                {currentPhoto.caption}
              </p>
            )}
          </div>

          {/* Šípka doprava */}
          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-white z-10"
            onClick={nextPhoto}
            aria-label="Ďalšia fotka"
            style={{ background: "rgba(0,0,0,0.4)", borderRadius: "50%" }}
          >
            <ChevronRight size={28} />
          </button>
        </div>
      )}

      {/* ── LIGHTBOX — Profilová fotka ────────────────────── */}
      {profilePhotoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.93)" }}
          onClick={() => setProfilePhotoOpen(false)}
        >
          <button
            className="absolute top-4 right-4 p-2 text-white z-10"
            onClick={() => setProfilePhotoOpen(false)}
            aria-label="Zavrieť"
          >
            <X size={32} />
          </button>
          <div className="flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={profile.profilePhotoUrl}
              alt={`${profile.firstName} ${profile.lastName}`}
              className="rounded-2xl object-contain shadow-2xl"
              style={{ maxWidth: "85vw", maxHeight: "80vh" }}
            />
            <p className="text-white text-center mt-3 text-[16px] opacity-90">
              {profile.firstName} {profile.lastName}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
