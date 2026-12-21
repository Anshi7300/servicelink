import Logo from "./Logo.jsx";
export default function Footer() {
  return (
    <footer className="bg-ink text-white/70 text-sm">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row justify-between gap-4">
        <div>
          <Logo dark />
          <p>One platform, multiple services, trusted professionals.</p>
        </div>
        <p>© {new Date().getFullYear()} ServiceLink. Built with the MERN stack.</p>
      </div>
    </footer>
  );
}
