// Premium fallback placeholder SVG for vehicles, accessories, parts & oils
export const FALLBACK_IMAGE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450' fill='none'%3E%3Crect width='600' height='450' fill='%23F8FAFC'/%3E%3Crect x='1' y='1' width='598' height='448' stroke='%23E2E8F0' stroke-width='2' stroke-dasharray='8 8' rx='8'/%3E%3Ccircle cx='300' cy='200' r='50' fill='%23F1F5F9' stroke='%23CBD5E1' stroke-width='3'/%3E%3Cpath d='M285 200L295 210L315 190' stroke='%23FF6B00' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ctext x='300' y='285' fill='%230F172A' font-family='sans-serif' font-size='18' font-weight='800' letter-spacing='2' text-anchor='middle'%3EMANTASH AUTOMOTIVES%3C/text%3E%3Ctext x='300' y='310' fill='%2364748B' font-family='sans-serif' font-size='13' font-weight='600' letter-spacing='1' text-anchor='middle'%3EIMAGE PREVIEW COMING SOON%3C/text%3E%3C/svg%3E`;

export const getImageUrl = (imageUrl: string | null | undefined): string => {
  if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.trim() === '') {
    return FALLBACK_IMAGE;
  }
  return imageUrl.trim();
};

export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.currentTarget;
  if (target.src !== FALLBACK_IMAGE) {
    target.onerror = null; // Prevent infinite fallback loops
    target.src = FALLBACK_IMAGE;
  }
};
