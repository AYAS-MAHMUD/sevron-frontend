import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HeartPulse,
  LifeBuoy,
  LockKeyhole,
  Microscope,
  Quote,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { getAllSpecialties, getDoctors } from "@/services/doctor.service";
import type { IDoctor, ISpecialty } from "@/types/doctor.types";

export default async function Home() {
  let doctors: IDoctor[] = [];
  let specialties: ISpecialty[] = [];
  let loadError = false;

  try {
    const [doctorsResponse, specialtiesResponse] = await Promise.all([
      getDoctors("page=1&limit=4"),
      getAllSpecialties(),
    ]);
    doctors = doctorsResponse.data ?? [];
    specialties = specialtiesResponse.data ?? [];
  } catch {
    loadError = true;
  }

  const services = [
    { title: "General Medicine", text: "Primary care for everyday health and preventive support.", icon: Stethoscope, color: "bg-cyan-50 text-cyan-700" },
    { title: "Cardiology", text: "Expert care for heart health, diagnosis, and long-term wellness.", icon: HeartPulse, color: "bg-rose-50 text-rose-600" },
    { title: "Diagnostics", text: "Accurate testing and clear results to guide your next step.", icon: Microscope, color: "bg-violet-50 text-violet-600" },
    { title: "Specialist Care", text: "Connect with experienced doctors across a range of specialties.", icon: UsersRound, color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="overflow-hidden">
      <section className="relative bg-[linear-gradient(135deg,#effafa_0%,#ffffff_58%,#eef7ff_100%)]">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 top-20 size-80 rounded-full bg-cyan-200/30 blur-3xl" />
          <div className="absolute right-[-120px] top-[-80px] size-[420px] rounded-full bg-sky-200/40 blur-3xl" />
        </div>

        <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-20">
          <div className="hero-enter-left max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-cyan-800 shadow-sm">
              <BadgeCheck className="size-4" />
              Compassionate care you can trust
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Better health begins with the{" "}
              <span className="text-[#087ea4]">right care.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Find trusted doctors, explore specialties, and book appointments with a simpler,
              more personal healthcare experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/consultation/doctor"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#087ea4] px-5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(8,126,164,.22)] transition hover:-translate-y-0.5 hover:bg-[#076786]"
              >
                Find a Doctor <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/#services"
                className="inline-flex h-12 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:border-cyan-300 hover:text-cyan-800"
              >
                Explore Services
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-slate-200 rounded-xl border border-white/70 bg-white/70 py-4 shadow-sm backdrop-blur">
              <div className="px-4 text-center">
                <p className="text-xl font-bold text-slate-950">20+</p>
                <p className="mt-1 text-xs text-slate-500">Specialists</p>
              </div>
              <div className="px-4 text-center">
                <p className="text-xl font-bold text-slate-950">24/7</p>
                <p className="mt-1 text-xs text-slate-500">Support</p>
              </div>
              <div className="px-4 text-center">
                <p className="text-xl font-bold text-slate-950">98%</p>
                <p className="mt-1 text-xs text-slate-500">Satisfaction</p>
              </div>
            </div>
          </div>

          <div className="hero-enter-right relative mx-auto w-full max-w-[520px] lg:mx-0 lg:ml-auto">
            <div className="absolute inset-10 rounded-[40px] bg-cyan-500/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[32px] border border-white bg-white/70 p-4 shadow-[0_30px_80px_rgba(15,76,92,.16)] backdrop-blur">
              <div className="relative min-h-[440px] overflow-hidden rounded-[24px] bg-[linear-gradient(145deg,#dff7f7_0%,#d9ecfb_55%,#eef7ff_100%)] p-7">
                <div className="absolute right-[-70px] top-[-60px] size-52 rounded-full border-[30px] border-white/35" />
                <div className="absolute bottom-[-90px] left-[-70px] size-64 rounded-full bg-cyan-300/20" />

                <div className="absolute left-1/2 top-12 flex -translate-x-1/2 flex-col items-center">
                  <div className="float-soft relative grid size-44 place-items-center rounded-full bg-white/70 shadow-[0_18px_50px_rgba(8,126,164,.16)]">
                    <div className="grid size-32 place-items-center rounded-full bg-[linear-gradient(145deg,#087ea4,#54bdd0)] text-white">
                      <Stethoscope className="size-16 stroke-[1.4]" />
                    </div>
                    <span className="absolute -right-2 top-5 grid size-12 place-items-center rounded-xl border-4 border-white bg-emerald-500 text-white shadow-md">
                      <BadgeCheck className="size-6" />
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-7 left-7 right-7">
                  <div className="rounded-2xl border border-white/80 bg-white/95 p-5 shadow-[0_14px_40px_rgba(8,47,73,.12)]">
                    <div className="flex items-center gap-4">
                      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-cyan-100 text-cyan-800">
                        <CalendarDays className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-700">Next appointment</p>
                        <p className="mt-1 font-bold text-slate-950">Easy online booking</p>
                        <p className="mt-1 text-sm text-slate-500">Choose a time that works for you</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-20 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">Verified doctors</p>
                  <p className="text-xs text-slate-500">Qualified & trusted</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-cyan-100 bg-[#f8fcfd] py-4" aria-label="Healthcare highlights">
        <div className="marquee-shell mx-auto max-w-7xl overflow-hidden">
          <div className="marquee-track flex min-w-max items-center">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {[
                  "Verified specialists",
                  "Simple appointment booking",
                  "Transparent consultation fees",
                  "Secure patient portal",
                  "Care when you need it",
                ].map((item) => (
                  <div key={`${copy}-${item}`} className="flex items-center gap-3 px-6 text-sm font-bold text-slate-600 sm:px-10">
                    <BadgeCheck className="size-4 text-cyan-600" />
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mt-8 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_18px_60px_rgba(15,76,92,.12)] sm:p-4">
            <div className="grid items-center gap-3 md:grid-cols-[1fr_1fr_auto]">
              <div className="flex h-12 items-center gap-3 rounded-xl bg-slate-50 px-4">
                <Search className="size-4 shrink-0 text-cyan-700" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Looking for</p>
                  <p className="text-sm font-semibold text-slate-800">Doctor or specialty</p>
                </div>
              </div>
              <div className="flex h-12 items-center gap-3 rounded-xl bg-slate-50 px-4">
                <Clock3 className="size-4 shrink-0 text-cyan-700" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Availability</p>
                  <p className="text-sm font-semibold text-slate-800">Any appointment time</p>
                </div>
              </div>
              <Link
                href="/consultation/doctor"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 text-sm font-bold text-white transition hover:bg-cyan-800"
              >
                Search doctors <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">How we can help</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Healthcare services for every need</h2>
            </div>
            <Link href="/consultation/doctor" className="inline-flex items-center gap-2 text-sm font-bold text-cyan-700 hover:text-cyan-900">
              View all doctors <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <article key={service.title} className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_18px_50px_rgba(15,76,92,.10)]">
                  <span className={`grid size-12 place-items-center rounded-xl ${service.color}`}>
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-950">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-500">{service.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[.72fr_1.28fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">Simple & seamless</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Your care, arranged in three easy steps
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
                From finding a trusted specialist to confirming your visit, Sevron keeps the experience clear and convenient.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { number: "01", title: "Choose a specialist", text: "Browse doctors and compare expertise, fees, and availability.", icon: Search },
                { number: "02", title: "Select a schedule", text: "Choose an appointment time that fits your day.", icon: CalendarDays },
                { number: "03", title: "Get the care you need", text: "Visit confidently with all the details in one place.", icon: CheckCircle2 },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <article key={step.number} className="relative rounded-2xl border border-slate-200 bg-[linear-gradient(145deg,#fff,#f8fcfd)] p-5">
                    <span className="absolute right-4 top-3 text-3xl font-black text-slate-100">{step.number}</span>
                    <span className="relative grid size-11 place-items-center rounded-xl bg-cyan-50 text-cyan-700">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-5 font-bold text-slate-950">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{step.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(135deg,#082f49_0%,#075985_58%,#087ea4_100%)] py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-8">
          <div className="relative">
            <div className="pulse-ring absolute -left-8 -top-8 size-32 rounded-full border border-cyan-300/20" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Care designed around you</p>
            <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight sm:text-4xl">
              Healthcare that feels clear, personal, and connected.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-cyan-50/75">
              Sevron brings essential care tools into one calm experience, helping patients make informed decisions and stay connected with trusted professionals.
            </p>
            <Link
              href="/register"
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-cyan-900 transition hover:-translate-y-0.5 hover:bg-cyan-50"
            >
              Create your account <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: "Trusted profiles", text: "Review experience, qualifications, and specialties before you decide." },
              { icon: Smartphone, title: "One simple portal", text: "Keep appointments and healthcare information easy to access." },
              { icon: LockKeyhole, title: "Privacy focused", text: "Carefully structured access protects your personal information." },
              { icon: LifeBuoy, title: "Helpful support", text: "Clear information and contact options whenever you need guidance." },
            ].map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <article
                  key={benefit.title}
                  className="benefit-card rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-white/[0.11]"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-cyan-200">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-bold">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-cyan-50/65">{benefit.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about" className="bg-[#f4f9fb] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-5 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">Meet our specialists</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Experienced doctors, here for you</h2>
            </div>
            <Link href="/consultation/doctor" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:border-cyan-300">
              Browse all <ArrowRight className="size-4" />
            </Link>
          </div>

          {loadError ? (
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
              Doctor information is temporarily unavailable. Please try again shortly.
            </div>
          ) : doctors.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No doctors are listed right now.
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.map((doctor) => {
                const names = doctor.name.split(" ").filter(Boolean);
                const initials = names.slice(0, 2).map((name) => name[0]).join("").toUpperCase();
                const specialtyTitles = doctor.specialties?.map((item) => item.specialty.title).slice(0, 2).join(" · ");

                return (
                  <article key={doctor.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="flex h-44 items-center justify-center bg-[linear-gradient(145deg,#ecfbfb,#edf5ff)]">
                      <div className="grid size-24 place-items-center rounded-full border-8 border-white bg-cyan-700 text-2xl font-bold text-white shadow-lg">
                        {initials || "DR"}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="truncate font-bold text-slate-950">{doctor.name}</h3>
                      <p className="mt-1 truncate text-sm text-cyan-700">{specialtyTitles || doctor.designation || "Healthcare specialist"}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                        <span>{doctor.experience ?? 0} years exp.</span>
                        <span>৳{doctor.appointmentFee?.toLocaleString()}</span>
                      </div>
                      <Link href={`/consultation/doctor/${doctor.id}`} className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg bg-slate-950 text-xs font-bold text-white hover:bg-cyan-800">
                        View Profile
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {specialties.length > 0 && (
            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {specialties.slice(0, 8).map((specialty) => (
                <span key={specialty.id} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
                  {specialty.title}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                quote: "The doctor search was clear and simple. I found the right specialist and booked my visit without any confusion.",
                name: "A. Rahman",
                detail: "Patient",
              },
              {
                quote: "I could compare specialties and appointment fees easily. It felt much more organized than a typical booking experience.",
                name: "Nusrat Jahan",
                detail: "Patient",
              },
              {
                quote: "Everything I needed was available in one place—from the doctor profile to scheduling and follow-up details.",
                name: "Tanvir Hasan",
                detail: "Patient",
              },
            ].map((testimonial) => (
              <article key={testimonial.name} className="rounded-2xl border border-slate-200 bg-[linear-gradient(145deg,#fff,#f8fcfd)] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full bg-cyan-50 text-cyan-700">
                    <Quote className="size-5" />
                  </span>
                  <div className="flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="size-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-5 text-sm leading-7 text-slate-600">“{testimonial.quote}”</p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-slate-950">{testimonial.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{testimonial.detail}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-5 grid overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["20+", "Specialists"],
              ["12+", "Care categories"],
              ["24/7", "Digital access"],
              ["4.9", "Average rating"],
            ].map(([value, label], index) => (
              <div key={label} className={`px-6 py-7 text-center ${index > 0 ? "border-t border-white/10 sm:border-l sm:border-t-0" : ""}`}>
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-[#f8fcfd] py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.75fr_1.25fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">Need to know</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
              Quick answers to help you get started with your next appointment.
            </p>
          </div>

          <div className="space-y-3">
            {[
              ["How do I find the right doctor?", "Use the doctor directory to search by name, specialty, gender, experience, or appointment fee."],
              ["Can I view a doctor’s profile before booking?", "Yes. Open any doctor profile to review qualifications, specialties, experience, fees, and other available details."],
              ["How do I book an appointment?", "Create or log in to your patient account, choose a doctor and schedule, then follow the booking flow."],
              ["Can I use Sevron on my phone?", "Yes. The Sevron experience is designed to work smoothly across mobile, tablet, and desktop screens."],
            ].map(([question, answer], index) => (
              <details
                key={question}
                open={index === 0}
                className="faq-item group rounded-2xl border border-slate-200 bg-white px-5 py-1 shadow-sm transition open:border-cyan-200 open:shadow-[0_12px_35px_rgba(15,76,92,.08)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="relative size-6 shrink-0 rounded-full bg-slate-100 text-slate-500 transition group-open:rotate-45 group-open:bg-cyan-50 group-open:text-cyan-700">
                    <span className="absolute left-1/2 top-1/2 h-px w-2.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                    <span className="absolute left-1/2 top-1/2 h-2.5 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-sm leading-7 text-slate-500">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#075985,#087ea4)] px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-14">
            <div className="absolute -right-16 -top-24 size-64 rounded-full border-[36px] border-white/5" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Start your care journey</p>
              <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight">Ready to find the right doctor?</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-cyan-100">Explore specialists and book a consultation in just a few clicks.</p>
            </div>
            <Link href="/consultation/doctor" className="relative mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-cyan-900 shadow-sm transition hover:bg-cyan-50 lg:mt-0">
              Find a Doctor <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}