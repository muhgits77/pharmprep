import { motion } from "framer-motion";


interface CategoryCardProps {
  title: string;
  icon: string;
  description: string;
  colorClass: string;
  onClick: () => void;
  delay?: number;
}

const CategoryCard = ({ title, icon, description, colorClass, onClick, delay = 0 }: CategoryCardProps) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`w-full p-4 rounded-2xl ${colorClass} text-left shadow-card transition-shadow hover:shadow-elevated`}
    >
      <span className="text-3xl mb-2 block">{icon}</span>
      <h3 className="font-display font-bold text-lg leading-tight mb-1">{title}</h3>
      <p className="text-sm leading-snug">{description}</p>
    </motion.button>
  );
};

export default CategoryCard;
