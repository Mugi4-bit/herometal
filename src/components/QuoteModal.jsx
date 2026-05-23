import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

export default function QuoteModal({ open, onClose, quoteId }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="panel max-w-md p-6 text-center"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
          >
            <button className="icon-button ml-auto" onClick={onClose} aria-label="Хаах">
              <X size={18} />
            </button>
            <CheckCircle2 className="mx-auto mt-2 text-signal" size={46} />
            <h3 className="mt-4 text-2xl font-semibold text-white">Үнийн санал илгээгдлээ</h3>
            <p className="mt-3 text-sm leading-6 text-steel">
              Таны хүсэлт бүртгэгдсэн. Манай инженер тооцооллыг шалгаад утсаар холбогдоно.
            </p>
            <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-silver">
              Дугаар: <span className="font-semibold text-white">{quoteId}</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
