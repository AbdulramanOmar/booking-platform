"use client";

import { useState } from "react";
import Image from "next/image";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Send,
  CheckCircle2,
  Headphones,
  Globe2,
  ChevronDown,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";
import { copy } from "@/lib/i18n";
import { usePlatform } from "@/components/PlatformProvider";
import {
  WhatsAppIcon,
  buildGeneralWhatsAppUrl,
} from "@/components/WhatsAppButton";

const TOPICS = {
  ar: [
    "إيجار شهري وعقود طويلة",
    "عقود شركات وموظفين",
    "حجز مجموعة / عائلة",
    "استفسار عن حجز قائم",
  ],
  en: [
    "Monthly & Long-Term Rental",
    "Corporate Housing Contract",
    "Group / Family Booking",
    "Existing Booking Support",
  ],
};

const FAQS = {
  ar: [
    {
      q: "هل الأسعار تشمل الفواتير والإنترنت والخدمة الفندقية؟",
      a: "نعم، جميع وحدات الإيجار تشمل الكهرباء والمياه والإنترنت فائق السرعة والتنظيف الدوري دون أي رسوم خفية.",
    },
    {
      q: "كيف أستفيد من خصم الإيجار الأسبوعي والشهري؟",
      a: "بمجرد اختيار 7 ليالٍ فأكثر يتم تطبيق خصم 10% تلقائياً وإلغاء رسوم التجهيز، ولـ 30 ليلة فأكثر تحصل على خصم 20%.",
    },
    {
      q: "هل يمكن تعديل موعد الحجز أو الإلغاء بعد التأكيد؟",
      a: "نعم، نوفر إلغاءً مجانياً قبل 48 ساعة من موعد الوصول، كما يمكنك تعديل التواريخ مباشرة من صفحة حجوزاتي.",
    },
  ],
  en: [
    {
      q: "Are utilities, fiber Wi-Fi, and housekeeping included?",
      a: "Yes, all rental residences include utilities, high-speed Wi-Fi, and scheduled hotel housekeeping with zero hidden fees.",
    },
    {
      q: "How do weekly and monthly rental discounts apply?",
      a: "Selecting 7+ nights automatically applies a 10% discount and waives the prep fee, while 30+ nights unlocks 20% off.",
    },
    {
      q: "Can I modify dates or cancel after booking?",
      a: "Yes, free cancellation is available up to 48 hours before check-in, and you can reschedule anytime from My Bookings.",
    },
  ],
};

export function ContactPageClient() {
  const { locale, user } = usePlatform();
  const t = copy[locale];
  const isAr = locale === "ar";

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setStatusMsg({ type: "ok", text: t.contact.success });
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Error sending inquiry",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildGeneralWhatsAppUrl(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Clean Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#EFF6FF] px-3.5 py-1 text-xs font-bold text-[#1D4ED8]">
          <Headphones className="h-3.5 w-3.5" />
          <span>
            {isAr
              ? "فريق الكونسيرج وخدمة الضيوف • استجابة فورية"
              : "Concierge & Guest Relations • Fast Response"}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          {isAr
            ? "تواصل معنا لإيجار مخصص أو استشارة فندقية"
            : "Get in Touch for Tailored Rentals & Concierge"}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {isAr
            ? "سواء كنت تبحث عن إقامة شهرية، عقد سكن لموظفي شركتك، أو مساعدة في حجز قائم — فريقنا جاهز لخدمتك على مدار الساعة."
            : "Whether you need a monthly stay, corporate housing contract, or help with an existing reservation, our specialists are ready 24/7."}
        </p>
      </div>

      {/* 4 Clean Contact Channel Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#128C7E] group-hover:bg-[#128C7E] group-hover:text-white transition-colors">
              <WhatsAppIcon className="h-5 w-5" />
            </div>
            {isAr ? (
              <ArrowUpLeft className="h-4 w-4 text-slate-400 group-hover:text-[#128C7E]" />
            ) : (
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#128C7E]" />
            )}
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {isAr ? "تواصل فوري" : "Instant Chat"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">
            {isAr ? "واتساب الكونسيرج" : "WhatsApp Concierge"}
          </p>
        </a>

        <a
          href="tel:+966115864756"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md transition-all"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] mb-3">
            <Phone className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {isAr ? "الرقم الموحد 24/7" : "24/7 Direct Line"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900" dir="ltr">
            +966 11 586 4756
          </p>
        </a>

        <a
          href="mailto:concierge@premiumstays.com"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md transition-all"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] mb-3">
            <Mail className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {isAr ? "البريد الرسمي" : "Official Email"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 truncate">
            concierge@premiumstays.com
          </p>
        </a>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] mb-3">
            <MapPin className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {t.contact.addressTitle}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 line-clamp-1">
            {isAr ? "حي العليا، الرياض" : "Al Olaya, Riyadh"}
          </p>
        </div>
      </div>

      {/* Main Clean Split Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Clean Light Form Card */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {isAr ? "أرسل طلبك أو استفسارك" : "Send Us Your Request"}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {isAr
                ? "اختر نوع الطلب أو اكتب تفاصيلك وسيتواصل معك مستشار الإقامة."
                : "Select a topic or write your inquiry and a stay advisor will reach out."}
            </p>
          </div>

          {/* Topic Chips */}
          <div className="mb-6">
            <p className="mb-2 text-xs font-bold text-slate-700">
              {isAr ? "اختيار سريع للموضوع:" : "Quick topic:"}
            </p>
            <div className="flex flex-wrap gap-2">
              {TOPICS[locale].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSubject(topic)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    subject === topic
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.contact.namePlaceholder} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? "مثال: عبدالله السالم" : "e.g. Abdullah Al-Salem"}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.contact.emailPlaceholder} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {isAr ? "رقم الجوال (اختياري)" : "Phone (Optional)"}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+966 5X XXX XXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {isAr ? "الموضوع *" : "Subject *"}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.contact.subjectPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                {isAr ? "تفاصيل الطلب *" : "Message Details *"}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.contact.messagePlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            {statusMsg && (
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold ${
                  statusMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#1E40AF] disabled:opacity-70 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? t.contact.sending : t.contact.submit}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50/80 px-5 py-3.5 text-sm font-bold text-[#128C7E] hover:bg-[#128C7E] hover:text-white transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{isAr ? "أو راسلنا واتساب" : "Or Chat on WhatsApp"}</span>
              </a>
            </div>
          </form>
        </div>

        {/* Right Side: Refined Office Showcase + FAQ */}
        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-52 w-full">
              <Image
                src="/images/unit-4.jpg"
                alt="Premium Stays Hospitality Lounge"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 inset-x-5 flex items-center justify-between text-white">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 border border-emerald-300/40 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100 backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    {isAr ? "متاح الآن 24/7" : "Live Support 24/7"}
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold">
                    {isAr ? "مكتب الضيافة المركزي" : "Central Hospitality Desk"}
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    {t.contact.addressTitle}
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5 leading-relaxed">
                    {t.contact.addressValue}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-1" />
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    {t.contact.hoursTitle}
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {t.contact.hoursValue}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-2.5">
                  <Globe2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  {isAr ? "مكاتب الإشراف المباشر في:" : "Direct Operations Across:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(isAr
                    ? ["الرياض", "جدة", "دبي", "لندن", "باريس", "الدوحة"]
                    : ["Riyadh", "Jeddah", "Dubai", "London", "Paris", "Doha"]
                  ).map((city) => (
                    <span
                      key={city}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Clean FAQ Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              {isAr ? "أسئلة متكررة حول الإيجار" : "Quick Rental FAQs"}
            </h3>
            <div className="divide-y divide-slate-100">
              {FAQS[locale].map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 text-start text-xs sm:text-sm font-bold text-slate-800 hover:text-[#1D4ED8] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          open ? "rotate-180 text-[#1D4ED8]" : ""
                        }`}
                      />
                    </button>
                    {open && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
