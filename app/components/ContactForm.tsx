"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle2, Loader2 } from "lucide-react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const isValid =
    name.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    query.trim().length >= 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1000);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setQuery("");
    setIsSubmitted(false);
  };

  return (
    <div className="bg-black/40 backdrop-blur-xl p-8 md:p-12 rounded-[3rem] border border-white/10 h-full">
      <div className="mb-12">
        <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary-red mb-2">Query Form</h2>
        <div className="h-[1px] w-24 bg-primary-red mb-6" />
        <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Send A <span className="text-primary-red">Message</span></h3>
      </div>

      {isSubmitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center text-center py-12 space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-500">
            <CheckCircle2 size={32} />
          </div>
          <h4 className="text-2xl font-black uppercase tracking-tighter text-white">
            Message Dispatched
          </h4>
          <p className="text-xs font-bold uppercase tracking-wider text-white/50 max-w-sm">
            Thanks, {name.trim()}. We received your inquiry (demo submission) and will get back to {email.trim()} soon.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 px-6 py-3 rounded-xl border border-white/10 hover:border-primary-red/50 text-xs font-black uppercase tracking-widest text-white/80 hover:text-white transition-colors"
          >
            Send Another Message
          </button>
        </motion.div>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="contact-name" className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4 block">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="YOUR NAME"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/10 focus:outline-none focus:border-primary-red/50 transition-all font-black text-xs tracking-widest"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="contact-email" className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4 block">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="EMAIL@EXAMPLE.COM"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/10 focus:outline-none focus:border-primary-red/50 transition-all font-black text-xs tracking-widest"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="contact-query" className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4 block">
              Your Query
            </label>
            <textarea
              id="contact-query"
              rows={5}
              required
              minLength={10}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="TELL US WHAT'S ON YOUR MIND..."
              className="w-full bg-white/5 border border-white/10 rounded-[2rem] px-6 py-6 text-white placeholder:text-white/10 focus:outline-none focus:border-primary-red/50 transition-all font-black text-xs tracking-widest resize-none"
            />
          </div>

          <motion.button
            whileHover={{ scale: isValid && !isSubmitting ? 1.02 : 1 }}
            whileTap={{ scale: isValid && !isSubmitting ? 0.98 : 1 }}
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full bg-primary-red text-white font-black uppercase tracking-[0.3em] text-xs py-6 rounded-2xl hover:bg-red-600 transition-all flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(255,59,48,0.3)] group disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Dispatching...
              </>
            ) : (
              <>
                Dispatch Message
                <Send className="w-4 h-4 transform transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </>
            )}
          </motion.button>
        </form>
      )}
    </div>
  );
}
