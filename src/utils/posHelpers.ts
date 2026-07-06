import { Product, Promotion } from '../types';

// Discount calculator function helper
export function calculateItemDiscount(
  product: Product, 
  qtyPiece: number, 
  qtyBox: number, 
  promotions: Promotion[]
): { discount: number; appliedPromo?: Promotion } {
  let highestDiscountAmount = 0;
  let selectedPromo: Promotion | undefined = undefined;

  const applicablePromos = promotions.filter(p => {
    if (!p.isActive) return false;
    if (p.targetCategory && p.targetCategory.toLowerCase() === product.category.toLowerCase()) return true;
    if (p.targetProductCode && p.targetProductCode.toUpperCase() === product.code.toUpperCase()) return true;
    return false;
  });

  for (const promo of applicablePromos) {
    let currentDiscount = 0;
    if (promo.type === 'seasonal' || promo.type === 'special_combo') {
      const pieceSubtotal = qtyPiece * product.pricePiece;
      const boxSubtotal = qtyBox * product.priceBox;
      currentDiscount = (pieceSubtotal + boxSubtotal) * (promo.discountPercentage / 100);
    } else if (promo.type === 'bulk_discount') {
      const boxSubtotal = qtyBox * product.priceBox;
      currentDiscount = boxSubtotal * (promo.discountPercentage / 100);
    }

    if (currentDiscount > highestDiscountAmount) {
      highestDiscountAmount = currentDiscount;
      selectedPromo = promo;
    }
  }

  return {
    discount: highestDiscountAmount,
    appliedPromo: selectedPromo
  };
}

// Play a highly polished, sober dual-tone chime ("Sonido Sileo") using native Web Audio API
export function playNotificationSound(isSoundMuted: boolean) {
  if (isSoundMuted) return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    // Warm low-pass filter to make the sound gentle, sober, and non-intrusive
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    
    // Harmonious double chime: E5 (659.25 Hz) followed by A5 (880.00 Hz)
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.00, ctx.currentTime + 0.055);
    
    // Sound envelope: sudden start, immediate very-low gain, fast decay
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.02); // very soft 6% volume
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4); // quick smooth fadeout
    
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime + 0.055);
    
    osc1.stop(ctx.currentTime + 0.45);
    osc2.stop(ctx.currentTime + 0.45);
  } catch (e) {
    console.warn('Audio Context interaction deferred:', e);
  }
}
