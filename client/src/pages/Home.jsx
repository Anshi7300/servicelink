import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Wrench, GraduationCap, PawPrint, Car, ShieldCheck, Star, CalendarCheck, KeyRound } from "lucide-react";


const categories = [
  { name: "Home Services", icon: Wrench, items: "Electrician, Plumbing, Cleaning, AC Repair" },
  { name: "Education", icon: GraduationCap, items: "Home tutors, Music, Computer, Languages" },
  { name: "Pet Care", icon: PawPrint, items: "Grooming, Walking" },
  { name: "Vehicle Care", icon: Car, items: "Car, Bike servicing, Washing" },
];

const steps = [
  { title: "Search", text: "Pick a service and your area." },
  { title: "Compare", text: "Check price, rating and experience." },
  { title: "Book", text: "Choose a time slot or ask for a quote." },
  { title: "Confirm with OTP", text: "Share the OTP only when the work is done." },
];

const why = [
  { icon: ShieldCheck, title: "Admin-verified providers", text: "Only approved professionals appear in search." },
  { icon: Star, title: "Real reviews", text: "Only customers with completed bookings can review." },
  { icon: CalendarCheck, title: "Live availability", text: "Slots already taken are never shown as free." },
  { icon: KeyRound, title: "OTP completion", text: "A job is marked done only after you share the OTP." },
];

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState({ search: "", location: "" });

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.search.trim()) params.set("search", q.search.trim());
    if (q.location.trim()) params.set("location", q.location.trim());
    navigate(`/services?${params.toString()}`);
  };
  return (
    <>
      {/* Hero */}
      <section className="bg-brand text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              The right professional, booked in minutes.
            </h1>
            <p className="mt-5 text-lg text-white/80 max-w-md">
              Electricians, tutors, pet groomers and mechanics near you. Verified, rated and easy to book.
            </p>
            <form className="mt-8 bg-white rounded-xl p-2 flex flex-col sm:flex-row gap-2 text-ink shadow-xl" onSubmit={submit}>
              <label className="flex items-center gap-2 flex-1 px-3">
                <Search size={18} className="text-brand" />
                <input
                  aria-label="Service"
                  className="w-full py-2 outline-none"
                  placeholder="What do you need? e.g. cleaning"
                  value={q.search}
                  onChange={(e) => setQ({ ...q, search: e.target.value })}
                />
              </label>
              <label className="flex items-center gap-2 flex-1 px-3 sm:border-l">
                <MapPin size={18} className="text-brand" />
                <input
                  aria-label="City"
                  className="w-full py-2 outline-none"
                  placeholder="Your city e.g. Ghaziabad"
                  value={q.location}
                  onChange={(e) => setQ({ ...q, location: e.target.value })}
                />
              </label>
              <button className="bg-marigold hover:bg-marigold-dark font-bold px-6 py-2 rounded-lg">Find</button>
            </form>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {categories.map(({ name, icon: Icon }, i) => (
              <div key={name} className={`rounded-2xl p-6 ${i % 3 === 0 ? "bg-marigold text-ink" : "bg-white/10"} ${i % 2 ? "mt-8" : ""}`}>
                <Icon size={32} />
                <p className="mt-10 font-display font-bold text-lg">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold">Browse by category</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map(({ name, icon: Icon, items }) => (
            <a href={`/services?search=${encodeURIComponent(name)}`} key={name} className="bg-white rounded-2xl p-6 border border-brand/10 hover:border-brand hover:shadow-lg transition">
              <span className="grid place-items-center w-12 h-12 rounded-xl bg-brand-light text-brand"><Icon /></span>
              <h3 className="mt-4 font-bold text-lg">{name}</h3>
              <p className="mt-1 text-sm text-ink/70">{items}</p>
            </a>
          ))}
        </div>
      </section>

      {/* How it works: a real sequence, so numbered */}
      <section className="bg-white scroll-mt-20" id="how">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold">How ServiceLink works</h2>
          <ol className="mt-8 grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-4 border-marigold pt-4">
                <span className="text-sm font-bold text-brand">Step {i + 1}</span>
                <h3 className="font-bold text-lg">{s.title}</h3>
                <p className="text-sm text-ink/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why choose */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold">Why people trust ServiceLink</h2>
        <div className="mt-8 grid sm:grid-cols-2 gap-6">
          {why.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon className="text-brand shrink-0" size={28} />
              <div><h3 className="font-bold">{title}</h3><p className="text-sm text-ink/70">{text}</p></div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
