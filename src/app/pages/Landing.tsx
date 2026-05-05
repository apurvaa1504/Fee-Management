import { Link } from 'react-router';

export function Landing() {
  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(/backgroundImage.jpg)',
        }}
      >
        <div className="absolute inset-0 bg-black/55" />
      </div>

      <header className="fixed top-0 left-0 right-0 h-16 z-50">
        <div className="h-full flex items-center justify-between px-8">
          <div className="flex items-center gap-2 text-white">
            <span className="text-2xl">🎓</span>
            <span className="font-bold">Tuition Fee Manager</span>
          </div>
        </div>
      </header>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-8">
        <h1 className="text-[56px] text-white font-bold mb-4 text-center">
          Welcome, Bhakti Teacher!
        </h1>
        <p className="text-[20px] text-white/90 mb-6 text-center">
          Manage your student fees with ease
        </p>
        <Link
          to="/dashboard"
          className="bg-[#2ecc71] text-white px-6 h-12 rounded-lg flex items-center gap-2 no-underline transition-all hover:bg-[#27ae60]"
        >
          Enter Fee →
        </Link>
      </div>

      <div className="absolute bottom-24 left-0 right-0 flex justify-center gap-2 z-10">
        <div className="w-2 h-2 rounded-full bg-white"></div>
        <div className="w-2 h-2 rounded-full bg-white/50"></div>
        <div className="w-2 h-2 rounded-full bg-white/50"></div>
        <div className="w-2 h-2 rounded-full bg-white/50"></div>
      </div>

      <footer className="absolute bottom-0 left-0 right-0 h-12 bg-[#1a2e4a] flex items-center justify-center z-10">
        <p className="text-gray-400 m-0">
          Tuition Fee Manager — Bhakti Classes © 2025
        </p>
      </footer>
    </div>
  );
}
