import { motion } from 'framer-motion';

export default function BodyDiagram({ onSelectPart, selectedPart }) {
  const bodyParts = [
    { id: 'head', label: 'Head', cx: 100, cy: 30, r: 20 },
    { id: 'chest', label: 'Chest', cx: 100, cy: 80, rx: 25, ry: 20 },
    { id: 'stomach', label: 'Stomach', cx: 100, cy: 130, rx: 25, ry: 25 },
    { id: 'left-arm', label: 'Left Arm', cx: 60, cy: 90, rx: 12, ry: 40, transform: 'rotate(20 60 90)' },
    { id: 'right-arm', label: 'Right Arm', cx: 140, cy: 90, rx: 12, ry: 40, transform: 'rotate(-20 140 90)' },
    { id: 'left-leg', label: 'Left Leg', cx: 80, cy: 200, rx: 15, ry: 50 },
    { id: 'right-leg', label: 'Right Leg', cx: 120, cy: 200, rx: 15, ry: 50 },
  ];

  return (
    <div className="flex flex-col items-center">
      <p className="text-sm text-gray-400 mb-4 font-medium">Click a body area to auto-fill the symptom location:</p>
      
      <div className="relative w-[200px] h-[280px] bg-dark-800/50 rounded-2xl border border-white/10 p-4 shadow-inner">
        <svg viewBox="0 0 200 280" className="w-full h-full drop-shadow-lg">
          {/* Neck (static) */}
          <rect x="92" y="45" width="16" height="20" fill="#3B82F6" opacity="0.3" />
          
          {bodyParts.map((part) => {
            const isSelected = selectedPart?.toLowerCase() === part.label.toLowerCase();
            const baseClass = "cursor-pointer transition-all duration-300 hover:opacity-100";
            const fill = isSelected ? "#EC4899" : "#3B82F6";
            const opacity = isSelected ? "0.9" : "0.4";

            return part.r ? (
              <motion.circle
                key={part.id}
                cx={part.cx} cy={part.cy} r={part.r}
                fill={fill} opacity={opacity}
                className={baseClass}
                whileHover={{ scale: 1.1 }}
                onClick={() => onSelectPart(part.label)}
              />
            ) : (
              <motion.ellipse
                key={part.id}
                cx={part.cx} cy={part.cy} rx={part.rx} ry={part.ry}
                transform={part.transform || ""}
                fill={fill} opacity={opacity}
                className={baseClass}
                whileHover={{ scale: 1.05 }}
                onClick={() => onSelectPart(part.label)}
              />
            );
          })}
        </svg>
      </div>

      {selectedPart && (
        <div className="mt-4 px-3 py-1.5 bg-pink-500/20 border border-pink-500/30 rounded-lg text-pink-400 text-sm font-semibold animate-fade-in">
          Selected: {selectedPart}
        </div>
      )}
    </div>
  );
}
