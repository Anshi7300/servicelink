import { Link } from "react-router-dom";
import { ShieldCheck, Users, Wrench, Star } from "lucide-react";

const roles = [
    { icon: Users, title: "Customers", text: "Search, compare and book local professionals, then track every booking in one place." },
    { icon: Wrench, title: "Service providers", text: "Create a profile, list services and prices, set availability and manage requests." },
    { icon: ShieldCheck, title: "Admins", text: "Verify providers, manage categories and resolve complaints to keep the platform trustworthy." },
];

export default function About() {
    return (
        <>
            <section className="bg-brand text-white">
                <div className="max-w-4xl mx-auto px-4 py-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold">One platform, multiple services, trusted professionals.</h1>
                    <p className="mt-5 text-lg text-white/80 max-w-2xl">
                        ServiceLink makes it easy to find and book reliable local services. Electricians, tutors, pet groomers and mechanics are all in one place, with clear prices and verified profiles.
                    </p>
                </div>
            </section>

            <section className="max-w-4xl mx-auto px-4 py-14">
                <h2 className="text-3xl font-bold">Why we built it</h2>
                <p className="mt-4 text-ink/80">
                    Finding a good professional is often slow and uncertain. There is no verification, prices are unclear and there is no proof the work was done. ServiceLink brings discovery, verified profiles, transparent pricing and booking together in one simple experience.
                </p>
            </section>

            <section className="bg-white">
                <div className="max-w-4xl mx-auto px-4 py-14">
                    <h2 className="text-3xl font-bold">Who uses ServiceLink</h2>
                    <div className="mt-8 grid md:grid-cols-3 gap-6">
                        {roles.map(({ icon: Icon, title, text }) => (
                            <div key={title}>
                                <span className="grid place-items-center w-12 h-12 rounded-xl bg-brand-light text-brand"><Icon /></span>
                                <h3 className="mt-3 font-bold text-lg">{title}</h3>
                                <p className="text-sm text-ink/70">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="max-w-4xl mx-auto px-4 py-14">
                <h2 className="text-3xl font-bold">What keeps it trustworthy</h2>
                <ul className="mt-6 space-y-4">
                    <li className="flex gap-3"><ShieldCheck className="text-brand shrink-0" /><span>Only providers approved by an admin appear in search.</span></li>
                    <li className="flex gap-3"><Star className="text-brand shrink-0" /><span>Only customers with a completed booking can leave a review.</span></li>
                    <li className="flex gap-3"><ShieldCheck className="text-brand shrink-0" /><span>A job is marked complete only after the customer shares a one-time OTP.</span></li>
                </ul>
                <Link to="/services" className="inline-block mt-8 bg-marigold hover:bg-marigold-dark font-bold px-6 py-3 rounded-lg">Browse services</Link>
            </section>
        </>
    );
}