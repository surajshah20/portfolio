"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowUpRight, Check } from "lucide-react";
import { profile } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const contactSchema = z.object({
  name: z.string().min(2, "Please enter at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  company: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("submitting");
    setServerError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setServerError(data.error || "Something went wrong. Please email directly.");
        return;
      }

      setStatus("success");
      reset();
    } catch {
      setStatus("error");
      setServerError("Network error. Please email directly.");
    }
  };

  return (
    <section id="contact" className="py-24 md:py-32 border-t border-stone bg-paper text-ink">
      <div className="editorial-container">
        <div className="mb-10 flex items-center justify-between">
          <span className="editorial-eyebrow">[05] — INQUIRIES</span>
          <span className="editorial-eyebrow hidden sm:inline">RESPONSE &lt; 24H</span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="font-display text-5xl sm:text-7xl lg:text-8xl uppercase tracking-[-0.02em] leading-[0.88] mb-16"
        >
          LET&apos;S WORK
          <br />
          <span className="text-accent">TOGETHER.</span>
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Direct channels */}
          <div className="lg:col-span-5 space-y-8">
            <p className="text-base leading-relaxed text-ash max-w-md">
              Open to full-stack engineering roles, contract builds, and technical
              collaborations. Reach out via the form or directly through any channel below.
            </p>

            <div className="border-t border-stone divide-y divide-stone font-mono text-xs uppercase tracking-[0.12em]">
              <a
                href={`mailto:${profile.email}`}
                className="py-4 flex items-center justify-between group hover:text-accent transition-colors"
              >
                <span className="text-ash">EMAIL</span>
                <span className="inline-flex items-center gap-1.5 text-ink group-hover:text-accent">
                  {profile.email}
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>

              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="py-4 flex items-center justify-between group hover:text-accent transition-colors"
              >
                <span className="text-ash">GITHUB</span>
                <span className="inline-flex items-center gap-1.5 text-ink group-hover:text-accent">
                  @surajshah20
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="py-4 flex items-center justify-between group hover:text-accent transition-colors"
              >
                <span className="text-ash">LINKEDIN</span>
                <span className="inline-flex items-center gap-1.5 text-ink group-hover:text-accent">
                  /in/surajshahcs
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>

              <div className="py-4 flex items-center justify-between">
                <span className="text-ash">LOCATION</span>
                <span className="text-ink">{profile.location}</span>
              </div>
            </div>
          </div>

          {/* Right: Validated editorial form */}
          <div className="lg:col-span-7">
            {status === "success" ? (
              <div className="border border-ink p-8 sm:p-10 space-y-4 bg-paper">
                <div className="inline-flex h-10 w-10 items-center justify-center bg-accent text-paper">
                  <Check className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-3xl uppercase tracking-tight">
                  MESSAGE RECEIVED.
                </h3>
                <p className="text-sm sm:text-base text-ash">
                  Thanks for reaching out. I&apos;ll get back to you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="font-mono text-xs tracking-[0.14em] uppercase border-b border-ink pb-0.5 hover:text-accent hover:border-accent transition-colors"
                >
                  SEND ANOTHER MESSAGE
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-8"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] tracking-[0.14em] uppercase text-ash mb-2"
                    >
                      NAME *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Your name"
                      aria-invalid={!!errors.name}
                      {...register("name")}
                      className="w-full bg-transparent border-b border-stone py-3 text-base text-ink placeholder:text-ash/50 focus:border-ink focus:outline-none transition-colors"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 font-mono text-[11px] text-accent">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] tracking-[0.14em] uppercase text-ash mb-2"
                    >
                      EMAIL *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="you@company.com"
                      aria-invalid={!!errors.email}
                      {...register("email")}
                      className="w-full bg-transparent border-b border-stone py-3 text-base text-ink placeholder:text-ash/50 focus:border-ink focus:outline-none transition-colors"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 font-mono text-[11px] text-accent">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-company"
                    className="block font-mono text-[11px] tracking-[0.14em] uppercase text-ash mb-2"
                  >
                    COMPANY / ORGANIZATION (OPTIONAL)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    placeholder="Where you work"
                    {...register("company")}
                    className="w-full bg-transparent border-b border-stone py-3 text-base text-ink placeholder:text-ash/50 focus:border-ink focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] tracking-[0.14em] uppercase text-ash mb-2"
                  >
                    PROJECT OR ROLE DETAILS *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Tell me about what you're building or hiring for..."
                    aria-invalid={!!errors.message}
                    {...register("message")}
                    className="w-full bg-transparent border-b border-stone py-3 text-base text-ink placeholder:text-ash/50 focus:border-ink focus:outline-none transition-colors resize-y"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 font-mono text-[11px] text-accent">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {status === "error" && serverError && (
                  <p role="alert" className="font-mono text-xs text-accent">
                    {serverError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex items-center justify-center bg-ink text-paper font-mono text-xs tracking-[0.16em] uppercase px-8 py-4 transition-colors duration-200 hover:bg-accent disabled:opacity-50"
                >
                  {status === "submitting" ? "SENDING..." : "SEND INQUIRY"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
