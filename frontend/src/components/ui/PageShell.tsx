import { motion } from "framer-motion";
import React from "react";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-[min(1200px,92vw)] py-8"
    >
      {children}
    </motion.main>
  );
}
