"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";

interface FittingModalProps {
  open: boolean;
  onClose: () => void;
}

export function FittingModal({ open, onClose }: FittingModalProps) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [atelierCity, setAtelierCity] = useState("Mayfair · London");
  const [preferredDate, setPreferredDate] = useState("2026-12-18");
  const [clothInterest, setClothInterest] = useState(
    "Super 150's Merino, 240g"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/fittings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          atelierCity,
          preferredDate,
          clothInterest,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Booking failed");
      setConfirmationId(data.appointment.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="relative w-full max-w-lg border border-white/20 bg-[#050A14] p-8 text-[#F5F7FA] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close private fitting modal"
              className="absolute right-5 top-5 p-1.5 text-white/60 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[10px] uppercase tracking-[0.24em] text-[#8A96A8]">
              OCTABOOT BESPOKE
            </p>
            <h3 className="font-serif-editorial mt-2 text-3xl font-normal">
              Book a Private Fitting
            </h3>

            {confirmationId ? (
              <div className="mt-6 border border-white/15 bg-white/[0.03] p-6">
                <div className="flex items-center gap-2.5 text-[#58A6FF]">
                  <Check className="h-4 w-4" />
                  <span className="font-mono-tabular text-xs uppercase tracking-widest">
                    Confirmed · {confirmationId}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#B8C2D0]">
                  Our head cutter at <strong>{atelierCity}</strong> has reserved
                  your private consultation for <strong>{preferredDate}</strong>{" "}
                  with bolts of {clothInterest} prepared.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmationId(null);
                    onClose();
                  }}
                  className="mt-6 border border-white/50 px-6 py-2.5 text-[10px] uppercase tracking-[0.22em] text-white transition hover:bg-white hover:text-black"
                >
                  Return to Atelier
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#8A96A8]">
                    Full Name
                  </label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Julian Sterling"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2D8CFF]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#8A96A8]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="julian@domain.com"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2D8CFF]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#8A96A8]">
                      Atelier
                    </label>
                    <select
                      value={atelierCity}
                      onChange={(e) => setAtelierCity(e.target.value)}
                      className="mt-1.5 w-full border border-white/15 bg-[#050A14] px-3 py-2.5 text-xs text-white outline-none focus:border-[#2D8CFF]"
                    >
                      <option value="Mayfair · London">Mayfair · London</option>
                      <option value="Milan · Via Gesù">Milan · Via Gesù</option>
                      <option value="New York · SoHo">New York · SoHo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#8A96A8]">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.03] px-3 py-2.5 text-xs text-white outline-none focus:border-[#2D8CFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#8A96A8]">
                    Cloth Preference
                  </label>
                  <select
                    value={clothInterest}
                    onChange={(e) => setClothInterest(e.target.value)}
                    className="mt-1.5 w-full border border-white/15 bg-[#050A14] px-3 py-2.5 text-xs text-white outline-none focus:border-[#2D8CFF]"
                  >
                    <option value="Super 150's Merino, 240g">
                      Super 150&apos;s Merino, 240g
                    </option>
                    <option value="Egyptian Two-Ply Poplin, 120s">
                      Egyptian Two-Ply Poplin, 120s
                    </option>
                    <option value="Mulberry Silk, Woven in Como">
                      Mulberry Silk, Woven in Como
                    </option>
                  </select>
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full border border-white/60 bg-transparent py-3 text-[10px] font-medium uppercase tracking-[0.24em] text-white transition hover:bg-white hover:text-black disabled:opacity-50"
                >
                  {submitting ? "RESERVING APPOINTMENT..." : "CONFIRM PRIVATE FITTING"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
