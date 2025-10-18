
"use client";

import { motion } from "framer-motion";

const ScoreOrb = ({ score }: { score: number }) => {
  let colorFrom, colorTo;
  if (score >= 75) {
    colorFrom = "#22c55e"; // green-500
    colorTo = "#4ade80";   // green-400
  } else if (score >= 40) {
    colorFrom = "#facc15"; // yellow-400
    colorTo = "#fde047";   // yellow-300
  } else {
    colorFrom = "#f43f5e"; // rose-500
    colorTo = "#fb7185";   // rose-400
  }

  return (
    <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: `radial-gradient(circle, ${colorTo} 20%, ${colorFrom} 70%, transparent 100%)`,
          filter: "blur(20px)",
        }}
      />
      <motion.div
        className="absolute inset-2 bg-background/50 backdrop-blur-sm rounded-full"
      />
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <motion.span
          className="text-5xl md:text-7xl font-bold font-headline text-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {score}
          <span className="text-4xl md:text-6xl">%</span>
        </motion.span>
        <motion.span
          className="text-lg font-medium text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Match
        </motion.span>
      </div>
    </div>
  );
};

export { ScoreOrb };
