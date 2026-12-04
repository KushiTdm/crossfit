import { useEffect, useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';

import { createRdv, rdvError } from '../rdv';

// Réservation réelle d'un cours d'essai sur la base de démonstration NeuraWeb (gestion : /admin/).
const rdv = createRdv('box-crossfit');
const COURSES = [
  { slug: 'essai-crossfit', name: 'CrossFit' },
  { slug: 'essai-jiu-jitsu', name: 'Jiu-Jitsu brésilien' },
  { slug: 'essai-halterophilie', name: 'Haltérophilie' },
  { slug: 'essai-open-gym', name: 'Open Gym' },
];
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

const infos = [
  {
    icon: MapPin,
    title: 'Adresse',
    lines: ['12 Rue du Sport', '75011 Paris'],
  },
  {
    icon: Phone,
    title: 'Téléphone',
    lines: ['+33 1 23 45 67 89'],
  },
  {
    icon: Mail,
    title: 'Email',
    lines: ['contact@thebox-crossfit.fr'],
  },
  {
    icon: Clock,
    title: 'Horaires d\'ouverture',
    lines: ['Lun–Ven : 06:00–22:00', 'Sam : 08:00–18:00', 'Dim : 09:00–13:00'],
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', interest: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState({ date: '', time: '' });
  const [slots, setSlots] = useState<{ time: string; free: boolean }[] | null>(null);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const course = form.interest || 'essai-crossfit';

  const loadSlots = () => {
    setSlots(null);
    setBooking(b => ({ ...b, time: '' }));
    if (booking.date) rdv.slots(course, booking.date).then(setSlots).catch(() => setSlots([]));
  };
  useEffect(loadSlots, [course, booking.date]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking.time) return setError('Choisis une date puis un horaire.');
    setLoading(true);
    setError('');
    try {
      const r = await rdv.book({ item: course, date: booking.date, time: booking.time, name: form.name, email: form.email, notes: form.message || undefined, locale: 'fr' });
      setReference(r.reference);
      setSent(true);
    } catch (ex) {
      setError(rdvError(ex, 'fr'));
      if ((ex as { code?: string }).code === 'slot_slot_taken') loadSlots();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-[#111111]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="font-condensed text-[#D4A017] text-xs tracking-[0.35em] uppercase mb-3">
            Prenons contact
          </p>
          <h2 className="section-title text-white text-5xl md:text-6xl mb-4">
            CONTACTEZ-NOUS
          </h2>
          <div className="w-16 h-0.5 bg-[#D4A017] mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left: info */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {infos.map(({ icon: Icon, title, lines }) => (
              <div key={title} className="flex gap-4">
                <div className="w-10 h-10 bg-[#D4A017]/10 border border-[#D4A017]/30 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-[#D4A017]" />
                </div>
                <div>
                  <p className="font-condensed font-700 text-white text-sm uppercase tracking-widest mb-1">
                    {title}
                  </p>
                  {lines.map(l => {
                    const href = title === 'Téléphone' ? `tel:${l.replace(/[^+\d]/g, '')}`
                      : title === 'Email' ? `mailto:${l}` : null;
                    return href
                      ? <p key={l} className="text-sm"><a href={href} className="text-[#aaa] underline-offset-4 hover:text-[#D4A017] hover:underline inline-block py-2">{l}</a></p>
                      : <p key={l} className="text-[#888] text-sm">{l}</p>;
                  })}
                </div>
              </div>
            ))}

            {/* Map placeholder */}
            <div className="relative mt-4 overflow-hidden h-48">
              <img
                src="https://images.pexels.com/photos/417023/pexels-photo-417023.jpeg?auto=compress&cs=tinysrgb&w=800&q=80"
                alt="Localisation"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="text-center">
                  <MapPin size={28} className="text-[#D4A017] mx-auto mb-2" />
                  <span className="font-condensed text-white text-sm uppercase tracking-widest">Voir sur la carte</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <div className="lg:col-span-3 bg-[#1A1A1A] border border-white/6 p-8 md:p-10">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-6">
                <CheckCircle size={52} className="text-[#D4A017]" />
                <div>
                  <h3 className="font-condensed font-800 text-white text-3xl uppercase mb-3">Essai réservé !</h3>
                  <p className="text-[#888] text-sm leading-relaxed">
                    Rendez-vous le {booking.date.split('-').reverse().join('/')} à {booking.time}. Référence {reference}.
                  </p>
                </div>
                <button onClick={() => { setSent(false); setBooking({ date: '', time: '' }); }} className="btn-outline text-xs mt-2">
                  Réserver un autre cours
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-condensed font-800 text-white text-2xl uppercase tracking-wide mb-8">
                  Essai Gratuit — 0 Engagement
                </h3>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">
                        Nom complet *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full bg-[#111] border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#D4A017] transition-colors duration-200 placeholder:text-[#444]"
                        placeholder="Jean Dupont"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full bg-[#111] border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#D4A017] transition-colors duration-200 placeholder:text-[#444]"
                        placeholder="jean@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="interest" className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">
                      Cours d’essai *
                    </label>
                    <select
                      id="interest"
                      name="interest"
                      value={course}
                      onChange={handleChange}
                      className="w-full bg-[#111] border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#D4A017] transition-colors duration-200 appearance-none"
                    >
                      {COURSES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="trial-date" className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">Date *</label>
                    <input id="trial-date" type="date" required min={today()} value={booking.date} onChange={e => setBooking({ date: e.target.value, time: '' })} className="w-full bg-[#111] border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#D4A017] [color-scheme:dark]" />
                  </div>
                  {booking.date && (
                    <div>
                      <span className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">Horaire *</span>
                      {slots === null ? <p className="text-sm text-[#888]">Chargement…</p>
                        : !slots.some(x => x.free) ? <p className="text-sm text-[#888]">Pas de cours disponible ce jour. Essaie une autre date.</p>
                        : <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {slots.filter(x => x.free).map(x => (
                              <button key={x.time} type="button" aria-pressed={booking.time === x.time} onClick={() => { setBooking(b => ({ ...b, time: x.time })); setError(''); }}
                                className={`py-3 text-sm border ${booking.time === x.time ? 'bg-[#D4A017] border-[#D4A017] text-black' : 'border-white/10 text-white bg-[#111]'}`}>{x.time}</button>
                            ))}
                          </div>}
                    </div>
                  )}
                  <div>
                    <label htmlFor="contact-message" className="block font-condensed text-xs uppercase tracking-widest text-[#999] mb-2">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      rows={4}
                      className="w-full bg-[#111] border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#D4A017] transition-colors duration-200 placeholder:text-[#444] resize-none"
                      placeholder="Dis-nous en plus sur toi et tes objectifs..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold justify-center mt-2 disabled:opacity-70"
                  >
                    {loading ? 'Réservation…' : (
                      <>
                        Réserver mon essai
                        <Send size={14} />
                      </>
                    )}
                  </button>
                  {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                  <p className="text-xs text-[#888]">Démonstration NeuraWeb : la réservation arrive dans l’application de gestion. N’entre pas de données réelles, tout est effacé sous 1 h.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
