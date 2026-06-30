import { create } from 'zustand';

export interface CustomCakeState {
  step: number;
  occasion: string;
  shape: string;
  shapeName: string;
  shapePrice: number;
  flavor: string;
  flavorName: string;
  flavorPrice: number;
  cream: string;
  creamName: string;
  creamPrice: number;
  theme: string;
  themeName: string;
  themePrice: number;
  weight: number; // in kg, default 1.0
  message: string;
  notes: string;
  images: string[]; // local base64 previews
  deliveryDate: string;
  deliveryTime: string;
  isEggless: boolean;

  setStep: (step: number) => void;
  updateSelection: (selections: Partial<Omit<CustomCakeState, 'setStep' | 'updateSelection' | 'resetCustomizer' | 'calculateBespokeTotal'>>) => void;
  resetCustomizer: () => void;
  calculateBespokeTotal: () => number;
}

export const useCustomCakeStore = create<CustomCakeState>((set, get) => ({
  step: 1,
  occasion: 'Birthday',
  shape: 'round',
  shapeName: 'Classic Round',
  shapePrice: 1200,
  flavor: 'truffle',
  flavorName: 'Belgian Dark Truffle',
  flavorPrice: 0,
  cream: 'ganache',
  creamName: 'Whipped Ganache',
  creamPrice: 300,
  theme: 'minimalist',
  themeName: 'Minimalist',
  themePrice: 800,
  weight: 1.0,
  message: '',
  notes: '',
  images: [],
  deliveryDate: '',
  deliveryTime: 'Evening (6pm - 9pm)',
  isEggless: false,

  setStep: (step) => set({ step: Math.min(4, Math.max(1, step)) }),
  
  updateSelection: (selections) => set((state) => ({ ...state, ...selections })),
  
  resetCustomizer: () => set({
    step: 1,
    occasion: 'Birthday',
    shape: 'round',
    shapeName: 'Classic Round',
    shapePrice: 1200,
    flavor: 'truffle',
    flavorName: 'Belgian Dark Truffle',
    flavorPrice: 0,
    cream: 'ganache',
    creamName: 'Whipped Ganache',
    creamPrice: 300,
    theme: 'minimalist',
    themeName: 'Minimalist',
    themePrice: 800,
    weight: 1.0,
    message: '',
    notes: '',
    images: [],
    deliveryDate: '',
    deliveryTime: 'Evening (6pm - 9pm)',
    isEggless: false,
  }),

  calculateBespokeTotal: () => {
    const s = get();
    // Pricing formula:
    // Base cake price = shapePrice * weight
    // Add-on prices = flavorPrice + creamPrice + themePrice
    const base = s.shapePrice * s.weight;
    const addons = s.flavorPrice + s.creamPrice + s.themePrice;
    return base + addons;
  }
}));
