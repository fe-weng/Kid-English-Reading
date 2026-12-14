import React from 'react';

interface WordIllustrationProps {
  wordId: string;
  className?: string;
}

export const WordIllustration: React.FC<WordIllustrationProps> = ({
  wordId,
  className = 'w-full h-full',
}) => {
  const renderArtwork = () => {
    switch (wordId) {
      case 'lion':
        return (
          <g>
            <circle cx="60" cy="60" r="36" fill="#EA580C" />
            <circle cx="38" cy="36" r="10" fill="#F59E0B" />
            <circle cx="82" cy="36" r="10" fill="#F59E0B" />
            <circle cx="60" cy="62" r="26" fill="#FCD34D" />
            <circle cx="50" cy="56" r="4" fill="#1E293B" />
            <circle cx="70" cy="56" r="4" fill="#1E293B" />
            <path d="M55 66H65L60 72Z" fill="#9A3412" />
            <path d="M52 75Q60 81 68 75" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'elephant':
        return (
          <g>
            <ellipse cx="32" cy="56" rx="18" ry="24" fill="#94A3B8" />
            <ellipse cx="88" cy="56" rx="18" ry="24" fill="#94A3B8" />
            <ellipse cx="32" cy="56" rx="11" ry="16" fill="#FDA4AF" />
            <ellipse cx="88" cy="56" rx="11" ry="16" fill="#FDA4AF" />
            <circle cx="60" cy="56" r="26" fill="#CBD5E1" />
            <circle cx="50" cy="50" r="4" fill="#0F172A" />
            <circle cx="70" cy="50" r="4" fill="#0F172A" />
            <path d="M54 60Q54 88 72 88Q78 88 78 81" stroke="#CBD5E1" strokeWidth="11" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'giraffe':
        return (
          <g>
            <rect x="48" y="42" width="24" height="58" rx="10" fill="#FBBF24" />
            <ellipse cx="60" cy="40" rx="20" ry="16" fill="#FCD34D" />
            <line x1="52" y1="26" x2="50" y2="16" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
            <line x1="68" y1="26" x2="70" y2="16" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="15" r="4" fill="#78350F" />
            <circle cx="70" cy="15" r="4" fill="#78350F" />
            <circle cx="52" cy="38" r="3.5" fill="#0F172A" />
            <circle cx="68" cy="38" r="3.5" fill="#0F172A" />
            <circle cx="56" cy="64" r="5" fill="#B45309" />
            <circle cx="64" cy="80" r="4" fill="#B45309" />
          </g>
        );
      case 'penguin':
        return (
          <g>
            <ellipse cx="60" cy="64" rx="28" ry="34" fill="#1E293B" />
            <ellipse cx="60" cy="70" rx="19" ry="24" fill="#FFFFFF" />
            <circle cx="51" cy="50" r="4" fill="#FFFFFF" />
            <circle cx="69" cy="50" r="4" fill="#FFFFFF" />
            <circle cx="51" cy="50" r="2" fill="#0F172A" />
            <circle cx="69" cy="50" r="2" fill="#0F172A" />
            <path d="M54 57H66L60 64Z" fill="#F59E0B" />
            <ellipse cx="47" cy="97" rx="9" ry="5" fill="#F59E0B" />
            <ellipse cx="73" cy="97" rx="9" ry="5" fill="#F59E0B" />
          </g>
        );
      case 'butterfly':
        return (
          <g>
            <ellipse cx="40" cy="46" rx="20" ry="18" fill="#38BDF8" />
            <ellipse cx="80" cy="46" rx="20" ry="18" fill="#38BDF8" />
            <ellipse cx="43" cy="74" rx="15" ry="14" fill="#F472B6" />
            <ellipse cx="77" cy="74" rx="15" ry="14" fill="#F472B6" />
            <circle cx="38" cy="44" r="6" fill="#FEF08A" />
            <circle cx="82" cy="44" r="6" fill="#FEF08A" />
            <rect x="56" y="34" width="8" height="54" rx="4" fill="#334155" />
            <path d="M58 34Q50 20 44 22" stroke="#334155" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M62 34Q70 20 76 22" stroke="#334155" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'octopus':
        return (
          <g>
            <circle cx="60" cy="48" r="26" fill="#F43F5E" />
            <path d="M36 66Q26 88 36 94" stroke="#E11D48" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M48 70Q44 92 50 96" stroke="#E11D48" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M72 70Q76 92 70 96" stroke="#E11D48" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M84 66Q94 88 84 94" stroke="#E11D48" strokeWidth="8" strokeLinecap="round" fill="none" />
            <circle cx="50" cy="46" r="5" fill="#FFFFFF" />
            <circle cx="70" cy="46" r="5" fill="#FFFFFF" />
            <circle cx="50" cy="46" r="2.5" fill="#0F172A" />
            <circle cx="70" cy="46" r="2.5" fill="#0F172A" />
          </g>
        );
      case 'strawberry':
        return (
          <g>
            <path d="M34 48C34 32 86 32 86 48C86 72 68 96 60 96C52 96 34 72 34 48Z" fill="#EF4444" />
            <path d="M42 34L60 44L78 34L68 24L60 32L52 24Z" fill="#10B981" />
            <circle cx="48" cy="54" r="2.5" fill="#FEF08A" />
            <circle cx="60" cy="58" r="2.5" fill="#FEF08A" />
            <circle cx="72" cy="54" r="2.5" fill="#FEF08A" />
            <circle cx="54" cy="72" r="2.5" fill="#FEF08A" />
            <circle cx="66" cy="72" r="2.5" fill="#FEF08A" />
            <circle cx="60" cy="84" r="2.5" fill="#FEF08A" />
          </g>
        );
      case 'watermelon':
        return (
          <g>
            <path d="M22 46A38 38 0 0 0 98 46Z" fill="#16A34A" />
            <path d="M28 46A32 32 0 0 0 92 46Z" fill="#ECFCCB" />
            <path d="M32 46A28 28 0 0 0 88 46Z" fill="#FB7185" />
            <circle cx="48" cy="56" r="2.5" fill="#1E293B" />
            <circle cx="60" cy="64" r="2.5" fill="#1E293B" />
            <circle cx="72" cy="56" r="2.5" fill="#1E293B" />
          </g>
        );
      case 'croissant':
        return (
          <g>
            <path d="M24 72C26 42 52 34 60 34C68 34 94 42 96 72C84 64 74 62 60 62C46 62 36 64 24 72Z" fill="#D97706" />
            <ellipse cx="60" cy="52" rx="16" ry="16" fill="#F59E0B" />
            <path d="M44 46Q40 58 46 66" stroke="#B45309" strokeWidth="3" fill="none" />
            <path d="M76 46Q80 58 74 66" stroke="#B45309" strokeWidth="3" fill="none" />
          </g>
        );
      case 'avocado':
        return (
          <g>
            <path d="M60 22C42 22 32 46 32 68C32 86 44 98 60 98C76 98 88 86 88 68C88 46 78 22 60 22Z" fill="#15803D" />
            <path d="M60 28C46 28 38 48 38 68C38 82 47 92 60 92C73 92 82 82 82 68C82 48 74 28 60 28Z" fill="#BEF264" />
            <circle cx="60" cy="70" r="14" fill="#92400E" />
          </g>
        );
      case 'pineapple':
        return (
          <g>
            <path d="M60 16L48 38H72Z" fill="#16A34A" />
            <path d="M44 22L54 40L40 42Z" fill="#22C55E" />
            <path d="M76 22L66 40L80 42Z" fill="#22C55E" />
            <rect x="38" y="38" width="44" height="58" rx="20" fill="#F59E0B" />
            <path d="M42 54L78 76M42 74L78 52" stroke="#B45309" strokeWidth="2.5" opacity="0.5" />
          </g>
        );
      case 'pancake':
        return (
          <g>
            <ellipse cx="60" cy="84" rx="38" ry="8" fill="#CBD5E1" />
            <ellipse cx="60" cy="74" rx="32" ry="9" fill="#D97706" />
            <ellipse cx="60" cy="63" rx="30" ry="9" fill="#F59E0B" />
            <ellipse cx="60" cy="52" rx="28" ry="9" fill="#FBBF24" />
            <rect x="52" y="42" width="16" height="8" rx="2" fill="#FEF08A" />
          </g>
        );
      case 'rocket':
        return (
          <g>
            <path d="M60 18C76 34 80 56 76 78H44C40 56 44 34 60 18Z" fill="#E2E8F0" />
            <path d="M60 18C68 26 73 36 75 44H45C47 36 52 26 60 18Z" fill="#EF4444" />
            <path d="M44 64L30 82H46Z" fill="#EF4444" />
            <path d="M76 64L90 82H74Z" fill="#EF4444" />
            <circle cx="60" cy="56" r="9" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
            <path d="M52 80L60 100L68 80Z" fill="#F59E0B" />
          </g>
        );
      case 'rainbow':
        return (
          <g>
            <path d="M22 76A38 38 0 0 1 98 76" stroke="#EF4444" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M29 76A31 31 0 0 1 91 76" stroke="#F59E0B" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M36 76A24 24 0 0 1 84 76" stroke="#22C55E" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M43 76A17 17 0 0 1 77 76" stroke="#0EA5E9" strokeWidth="7" fill="none" strokeLinecap="round" />
            <circle cx="26" cy="80" r="10" fill="#FFFFFF" />
            <circle cx="94" cy="80" r="10" fill="#FFFFFF" />
          </g>
        );
      case 'volcano':
        return (
          <g>
            <path d="M20 94L48 44H72L100 94Z" fill="#78350F" />
            <path d="M48 44Q60 54 72 44L66 58L58 52L52 60Z" fill="#EF4444" />
            <circle cx="56" cy="30" r="7" fill="#CBD5E1" />
            <circle cx="68" cy="22" r="9" fill="#94A3B8" />
          </g>
        );
      case 'telescope':
        return (
          <g>
            <line x1="60" y1="58" x2="36" y2="96" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1="60" y1="58" x2="84" y2="96" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1="60" y1="58" x2="60" y2="96" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <g transform="rotate(-25 60 52)">
              <rect x="26" y="42" width="64" height="18" rx="4" fill="#0284C7" />
              <rect x="82" y="40" width="12" height="22" rx="3" fill="#F59E0B" />
            </g>
          </g>
        );
      case 'comet':
        return (
          <g>
            <path d="M38 78L88 26" stroke="#FDE047" strokeWidth="14" strokeLinecap="round" opacity="0.6" />
            <path d="M38 78L76 38" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
            <circle cx="36" cy="80" r="14" fill="#0284C7" />
            <circle cx="32" cy="76" r="4" fill="#BAE6FD" />
          </g>
        );
      case 'glacier':
        return (
          <g>
            <path d="M18 92L44 36L62 56L78 28L102 92Z" fill="#BAE6FD" />
            <path d="M44 36L62 56L54 92H18Z" fill="#38BDF8" />
            <path d="M78 28L102 92H72Z" fill="#0284C7" />
          </g>
        );
      case 'backpack':
        return (
          <g>
            <path d="M48 32C48 22 72 22 72 32" stroke="#B45309" strokeWidth="6" fill="none" />
            <rect x="32" y="32" width="56" height="62" rx="16" fill="#F59E0B" />
            <rect x="40" y="56" width="40" height="28" rx="8" fill="#FCD34D" />
            <line x1="40" y1="48" x2="80" y2="48" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'umbrella':
        return (
          <g>
            <path d="M22 56A38 34 0 0 1 98 56Z" fill="#EF4444" />
            <line x1="60" y1="20" x2="60" y2="86" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <path d="M60 86C60 95 72 95 72 86" stroke="#475569" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'bicycle':
        return (
          <g>
            <circle cx="34" cy="74" r="16" stroke="#0F172A" strokeWidth="4" fill="none" />
            <circle cx="86" cy="74" r="16" stroke="#0F172A" strokeWidth="4" fill="none" />
            <path d="M34 74L54 48H74L86 74M54 48L62 74H34" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <line x1="48" y1="44" x2="58" y2="44" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'compass':
        return (
          <g>
            <circle cx="60" cy="60" r="34" fill="#F59E0B" />
            <circle cx="60" cy="60" r="27" fill="#FFFFFF" />
            <path d="M60 36L67 60H53Z" fill="#EF4444" />
            <path d="M60 84L67 60H53Z" fill="#334155" />
            <circle cx="60" cy="60" r="4" fill="#F59E0B" />
          </g>
        );
      case 'lantern':
        return (
          <g>
            <path d="M48 26C48 18 72 18 72 26" stroke="#475569" strokeWidth="4" fill="none" />
            <rect x="40" y="28" width="40" height="8" rx="3" fill="#334155" />
            <rect x="36" y="36" width="48" height="48" rx="16" fill="#F97316" />
            <rect x="46" y="42" width="28" height="36" rx="10" fill="#FEF08A" />
            <rect x="40" y="84" width="40" height="8" rx="3" fill="#334155" />
          </g>
        );
      case 'microscope':
        return (
          <g>
            <rect x="32" y="86" width="56" height="10" rx="4" fill="#334155" />
            <path d="M72 86C84 86 86 44 68 42" stroke="#475569" strokeWidth="7" fill="none" strokeLinecap="round" />
            <g transform="rotate(-20 56 46)">
              <rect x="48" y="24" width="14" height="38" rx="3" fill="#0284C7" />
            </g>
            <rect x="38" y="70" width="28" height="5" rx="2" fill="#0F172A" />
          </g>
        );
      case 'violin':
        return (
          <g>
            <line x1="60" y1="18" x2="60" y2="90" stroke="#451A03" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="60" cy="52" rx="16" ry="14" fill="#B45309" />
            <ellipse cx="60" cy="74" rx="22" ry="18" fill="#D97706" />
            <line x1="30" y1="86" x2="90" y2="34" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'skateboard':
        return (
          <g>
            <g transform="rotate(-14 60 60)">
              <rect x="20" y="52" width="80" height="14" rx="7" fill="#0284C7" />
              <circle cx="36" cy="72" r="7" fill="#F59E0B" />
              <circle cx="84" cy="72" r="7" fill="#F59E0B" />
            </g>
          </g>
        );
      case 'basketball':
        return (
          <g>
            <circle cx="60" cy="60" r="34" fill="#EA580C" />
            <line x1="26" y1="60" x2="94" y2="60" stroke="#431407" strokeWidth="3" />
            <line x1="60" y1="26" x2="60" y2="94" stroke="#431407" strokeWidth="3" />
            <path d="M36 36Q54 60 36 84" stroke="#431407" strokeWidth="3" fill="none" />
            <path d="M84 36Q66 60 84 84" stroke="#431407" strokeWidth="3" fill="none" />
          </g>
        );
      case 'xylophone':
        return (
          <g>
            <rect x="24" y="34" width="12" height="52" rx="4" fill="#EF4444" />
            <rect x="40" y="38" width="12" height="44" rx="4" fill="#F59E0B" />
            <rect x="56" y="42" width="12" height="36" rx="4" fill="#22C55E" />
            <rect x="72" y="46" width="12" height="28" rx="4" fill="#0EA5E9" />
            <rect x="88" y="50" width="10" height="20" rx="4" fill="#6366F1" />
          </g>
        );
      case 'trophy':
        return (
          <g>
            <path d="M38 28H82V50C82 64 72 72 60 72C48 72 38 64 38 50Z" fill="#F59E0B" />
            <path d="M38 34H28C28 50 34 54 40 54" stroke="#D97706" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M82 34H92C92 50 86 54 80 54" stroke="#D97706" strokeWidth="5" fill="none" strokeLinecap="round" />
            <rect x="55" y="72" width="10" height="14" fill="#D97706" />
            <rect x="42" y="86" width="36" height="10" rx="3" fill="#92400E" />
          </g>
        );
      case 'surfboard':
      default:
        return (
          <g>
            <path d="M60 16C76 34 78 72 64 98H56C42 72 44 34 60 16Z" fill="#0EA5E9" />
            <line x1="60" y1="20" x2="60" y2="96" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M22 86Q42 78 60 86Q78 94 98 86" stroke="#38BDF8" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {renderArtwork()}
    </svg>
  );
};
