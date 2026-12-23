"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Clock, Phone, Mail, Send, CheckCircle2 } from "lucide-react";
import { copy } from "@/lib/i18n";
import { usePlatform } from "@/components/PlatformProvider";

export function ContactPageClient() {
  const { locale, user } = usePlatform();
  const t = copy[locale];
  const isAr = locale === "ar";

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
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

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
          <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
          <span>+ {t.contact.eyebrow}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
          {isAr ? "تواصل معنا واستشارات الحجز المخصص" : "Contact & Custom Concierge Desk"}
        </h1>
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-3xl shadow-lg border border-slate-200 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-[#1E293B] p-8 sm:p-12 text-white">
          <h2 className="text-xl sm:text-2xl font-bold leading-tight">
            {t.contact.title}
          </h2>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.contact.namePlaceholder}
                className="w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.contact.emailPlaceholder}
                className="w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t.contact.subjectPlaceholder}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.contact.messagePlaceholder}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />

            {statusMsg && (
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold ${
                  statusMsg.type === "ok"
                    ? "bg-emerald-500/20 text-emerald-100 border border-emerald-400/40"
                    : "bg-rose-500/20 text-rose-100 border border-rose-400/40"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#1E40AF] disabled:opacity-70 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? t.contact.sending : t.contact.submit}</span>
            </button>
          </form>
        </div>

        <div className="relative lg:col-span-5 min-h-[360px] flex flex-col justify-center p-8 sm:p-12 text-white">
          <Image
            src="/images/unit-4.jpg"
            alt="Concierge office"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/82" />

          <div className="relative z-10 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#60A5FA]" />
                {t.contact.addressTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-100 leading-relaxed">
                {t.contact.addressValue}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#60A5FA]" />
                {t.contact.hoursTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-100">{t.contact.hoursValue}</p>
            </div>
            <div className="space-y-1.5 text-sm text-slate-100">
              <p className="flex items-center gap-2" dir="ltr">
                <Phone className="h-4 w-4 text-[#60A5FA]" />
                <span>+966 11 586 4756</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#60A5FA]" />
                <span>concierge@premiumstays.com</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
