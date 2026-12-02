import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#082f49] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-5">
          <Link href="/" className="flex items-center gap-2 text-white">
            <span className="grid size-10 place-items-center rounded-xl bg-white/10">
              <HeartPulse className="size-5" />
            </span>
            <span className="text-xl font-bold">Sevron</span>
          </Link>
          <p className="max-w-sm text-sm leading-7 text-slate-400">
            Modern healthcare made personal. Find trusted specialists, manage appointments,
            and take confident steps toward better health.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">Explore</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm">
            <Link href="/consultation/doctor" className="hover:text-white">Find a Doctor</Link>
            <Link href="/#services" className="hover:text-white">Our Services</Link>
            <Link href="/#about" className="hover:text-white">About Sevron</Link>
            <Link href="/register" className="hover:text-white">Create Account</Link>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Support</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm">
            <Link href="/consultation/doctor" className="hover:text-white">Appointments</Link>
            <Link href="/login" className="hover:text-white">Patient Portal</Link>
            <a href="mailto:support@sevron.health" className="hover:text-white">Help Center</a>
            <a href="mailto:support@sevron.health" className="hover:text-white">Contact Us</a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Contact</h3>
          <div className="mt-5 space-y-4 text-sm">
            <p className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 shrink-0" /> GEC Circle, Chattogram, Bangladesh</p>
            <a href="tel:+8801800000000" className="flex items-center gap-3 hover:text-white"><Phone className="size-4" /> +880 1800-000000</a>
            <a href="mailto:support@sevron.health" className="flex items-center gap-3 hover:text-white"><Mail className="size-4" /> support@sevron.health</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© 2026 Sevron Healthcare. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
