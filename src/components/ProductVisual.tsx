import React, { useState } from 'react';

interface ProductVisualProps {
  imageKey: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageKey,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageKey.startsWith('svg:') || imgFailed) {
    const variant = imageKey.replace('svg:', '');
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-b from-[#EDE9E0] via-[#E8E3D8] to-[#DFD9CC] flex items-center justify-center overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <StudioFurnitureSvg variant={variant} />
      </div>
    );
  }

  return (
    <img
      src={imageKey}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

const StudioFurnitureSvg: React.FC<{ variant: string }> = ({ variant }) => {
  switch (variant) {
    case 'coffee-table':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5 drop-shadow-sm" fill="none">
          <ellipse cx="200" cy="232" rx="138" ry="16" fill="#C9C1B2" opacity="0.55" />
          {/* Travertine Plinth Legs */}
          <rect x="115" y="162" width="44" height="66" rx="2" fill="#D8D0C1" stroke="#B7AD9B" strokeWidth="1.5" />
          <rect x="241" y="162" width="44" height="66" rx="2" fill="#CEC5B4" stroke="#B7AD9B" strokeWidth="1.5" />
          {/* Chamfered Travertine Slab Top */}
          <path d="M58 148 L342 148 L330 166 L70 166 Z" fill="#E3DDD0" stroke="#B7AD9B" strokeWidth="1.5" />
          <ellipse cx="200" cy="146" rx="142" ry="18" fill="#F2EDE4" stroke="#C5BCA9" strokeWidth="1.5" />
          {/* Subtle Travertine Veining */}
          <path d="M108 144 Q165 138 232 148" stroke="#CFC6B4" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M192 152 Q245 147 294 149" stroke="#CFC6B4" strokeWidth="1.2" strokeLinecap="round" />
          {/* Ceramic Vessel Accent */}
          <path d="M168 122 C164 134 166 144 182 144 C198 144 200 134 196 122 Z" fill="#8B5A2B" opacity="0.88" />
          <ellipse cx="182" cy="122" rx="14" ry="4" fill="#A06B38" />
        </svg>
      );
    case 'credenza':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="236" rx="154" ry="12" fill="#C9C1B2" opacity="0.5" />
          {/* Teak Tapered Legs */}
          <path d="M84 202 L78 232 L88 232 L95 202 Z" fill="#704724" />
          <path d="M316 202 L322 232 L312 232 L305 202 Z" fill="#704724" />
          <rect x="195" y="202" width="10" height="24" fill="#633D1E" />
          {/* Main Cabinet Body */}
          <rect x="58" y="128" width="284" height="74" rx="4" fill="#9E6B3B" stroke="#7A4F26" strokeWidth="1.5" />
          {/* Top Rim */}
          <rect x="54" y="124" width="292" height="8" rx="2" fill="#B27C49" stroke="#7A4F26" strokeWidth="1.2" />
          {/* 4 Sliding Fluted Doors */}
          <rect x="66" y="136" width="64" height="58" rx="2" fill="#8C5B2E" stroke="#6B421E" strokeWidth="1" />
          <rect x="134" y="136" width="64" height="58" rx="2" fill="#946233" stroke="#6B421E" strokeWidth="1" />
          <rect x="202" y="136" width="64" height="58" rx="2" fill="#946233" stroke="#6B421E" strokeWidth="1" />
          <rect x="270" y="136" width="64" height="58" rx="2" fill="#8C5B2E" stroke="#6B421E" strokeWidth="1" />
          {/* Brass Pulls */}
          <rect x="122" y="160" width="3" height="12" rx="1" fill="#D9B777" />
          <rect x="140" y="160" width="3" height="12" rx="1" fill="#D9B777" />
          <rect x="258" y="160" width="3" height="12" rx="1" fill="#D9B777" />
          <rect x="276" y="160" width="3" height="12" rx="1" fill="#D9B777" />
        </svg>
      );
    case 'bar-stool':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="252" rx="84" ry="11" fill="#C9C1B2" opacity="0.5" />
          {/* Wooden Stool Legs */}
          <path d="M164 148 L142 248 L152 248 L174 148 Z" fill="#87562A" />
          <path d="M236 148 L258 248 L248 248 L226 148 Z" fill="#87562A" />
          <path d="M178 148 L168 238 L176 238 L185 148 Z" fill="#6E441F" />
          <path d="M222 148 L232 238 L224 238 L215 148 Z" fill="#6E441F" />
          {/* Brass Footrest */}
          <rect x="148" y="210" width="104" height="5" rx="2" fill="#C8A258" />
          {/* Curved Rattan Backrest */}
          <path d="M156 138 C156 88 168 72 200 72 C232 72 244 88 244 138" stroke="#87562A" strokeWidth="10" strokeLinecap="round" />
          <path d="M168 122 C170 92 179 84 200 84 C221 84 230 92 232 122 Z" fill="#D7BD91" stroke="#B69765" strokeWidth="1.5" />
          {/* Seat Cushion */}
          <rect x="150" y="132" width="100" height="18" rx="6" fill="#EFEAE0" stroke="#C6BEB0" strokeWidth="1.5" />
        </svg>
      );
    case 'sideboard':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="250" rx="124" ry="12" fill="#C9C1B2" opacity="0.5" />
          {/* Legs */}
          <rect x="108" y="220" width="10" height="26" rx="2" fill="#7D5229" />
          <rect x="282" y="220" width="10" height="26" rx="2" fill="#7D5229" />
          {/* Cabinet Frame */}
          <rect x="96" y="72" width="208" height="150" rx="4" fill="#AE7C4B" stroke="#7A4F26" strokeWidth="1.5" />
          {/* Reeded Glass Doors */}
          <rect x="108" y="84" width="88" height="124" rx="2" fill="#DCE3E0" stroke="#7A4F26" strokeWidth="1.5" />
          <rect x="204" y="84" width="88" height="124" rx="2" fill="#DCE3E0" stroke="#7A4F26" strokeWidth="1.5" />
          {/* Interior Shelves visible behind fluted glass */}
          <line x1="110" y1="126" x2="290" y2="126" stroke="#9B7550" strokeWidth="3" opacity="0.45" />
          <line x1="110" y1="168" x2="290" y2="168" stroke="#9B7550" strokeWidth="3" opacity="0.45" />
          {/* Vertical Fluting lines */}
          {[120, 132, 144, 156, 168, 180, 216, 228, 240, 252, 264, 276].map((x) => (
            <line key={x} x1={x} y1="86" x2={x} y2="206" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.55" />
          ))}
          <circle cx="188" cy="148" r="3" fill="#C9A258" />
          <circle cx="212" cy="148" r="3" fill="#C9A258" />
        </svg>
      );
    case 'architect-desk':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="238" rx="146" ry="12" fill="#C9C1B2" opacity="0.5" />
          {/* Trestle Side Legs */}
          <path d="M88 134 L72 234 L84 234 L100 134 Z" fill="#8A5A2D" />
          <path d="M312 134 L328 234 L316 234 L300 134 Z" fill="#8A5A2D" />
          <line x1="80" y1="196" x2="320" y2="196" stroke="#704724" strokeWidth="5" />
          {/* Apron with Hidden Drawers */}
          <rect x="86" y="122" width="228" height="28" rx="2" fill="#9E6B3B" stroke="#704724" strokeWidth="1.5" />
          <line x1="200" y1="124" x2="200" y2="148" stroke="#704724" strokeWidth="1.5" />
          {/* Desktop */}
          <rect x="64" y="112" width="272" height="12" rx="3" fill="#B9844E" stroke="#704724" strokeWidth="1.5" />
          {/* Leather Desk Blotter */}
          <rect x="144" y="109" width="112" height="4" rx="1" fill="#3B352E" />
          {/* Brass Desk Lamp Silhouette */}
          <path d="M276 112 L276 74 L256 64" stroke="#B68E48" strokeWidth="3" strokeLinecap="round" />
          <path d="M244 66 L268 66 L262 56 L250 56 Z" fill="#2A2622" />
        </svg>
      );
    case 'nightstand':
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="242" rx="92" ry="12" fill="#C9C1B2" opacity="0.5" />
          {/* Legs */}
          <rect x="132" y="200" width="12" height="38" rx="2" fill="#7A4F26" />
          <rect x="256" y="200" width="12" height="38" rx="2" fill="#7A4F26" />
          {/* Teak Body */}
          <rect x="124" y="106" width="152" height="96" rx="4" fill="#9E6B3B" stroke="#704724" strokeWidth="1.5" />
          {/* Andesite Stone Top */}
          <rect x="120" y="96" width="160" height="12" rx="2" fill="#5D5A54" stroke="#45423D" strokeWidth="1.5" />
          {/* Drawer */}
          <rect x="134" y="116" width="132" height="36" rx="2" fill="#8C5B2E" stroke="#704724" strokeWidth="1.2" />
          <rect x="188" y="132" width="24" height="4" rx="2" fill="#D9B777" />
          {/* Open Shelf */}
          <rect x="134" y="160" width="132" height="32" rx="2" fill="#6D4420" />
          {/* Stacked Books */}
          <rect x="148" y="178" width="54" height="10" rx="1" fill="#E8E1D5" />
          <rect x="152" y="169" width="44" height="9" rx="1" fill="#C9BFA9" />
        </svg>
      );
    case 'wardrobe':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-4/5 h-4/5" fill="none">
          <ellipse cx="200" cy="260" rx="126" ry="11" fill="#C9C1B2" opacity="0.5" />
          {/* Base Plinth */}
          <rect x="116" y="242" width="168" height="14" rx="2" fill="#6D4420" />
          {/* Wardrobe Box */}
          <rect x="108" y="44" width="184" height="200" rx="4" fill="#9E6B3B" stroke="#704724" strokeWidth="1.5" />
          {/* Two Slatted Sliding Doors */}
          <rect x="118" y="54" width="80" height="180" rx="2" fill="#8E5D30" stroke="#6B421E" strokeWidth="1.2" />
          <rect x="202" y="54" width="80" height="180" rx="2" fill="#966435" stroke="#6B421E" strokeWidth="1.2" />
          {/* Vertical Wood Slats */}
          {[128, 138, 148, 158, 168, 178, 188, 212, 222, 232, 242, 252, 262, 272].map((x) => (
            <line key={x} x1={x} y1="62" x2={x} y2="226" stroke="#6D4420" strokeWidth="2" opacity="0.55" />
          ))}
          <rect x="190" y="132" width="3" height="26" rx="1" fill="#D9B777" />
          <rect x="207" y="132" width="3" height="26" rx="1" fill="#D9B777" />
        </svg>
      );
  }
};
