"use client";

import { ContactForm } from "@/components/contact/contact-form";
import { ContactMethods } from "@/components/contact/contact-methods";
import { ProcessNotes } from "./footer";

export function Contact() {
  return (
    <section id="contact" className="relative mx-auto grid max-w-7xl scroll-mt-24 items-start gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <ProcessNotes />
      <div className="min-w-0 rounded-3xl border border-cyan-200/15 bg-[#0a192f]/90 p-4 shadow-xl sm:p-6">
        {process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
          ? <ContactForm/> : <h2 className="text-2xl font-bold">Contact Me</h2>}
        <ContactMethods/>
      </div>
    </section>
  );
}
