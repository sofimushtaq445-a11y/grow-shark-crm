import { motion } from "framer-motion";

function StatsCard({ title, value, color }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-card rounded-xl shadow-card border border-border p-4 sm:p-5 hover:shadow-card-hover transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground text-xs font-medium">{title}</p>
          <p className="text-xl sm:text-2xl font-bold mt-1" style={{ color }}>{value}</p>
        </div>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}12` }}>
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>
    </motion.div>
  );
}

export default StatsCard;
