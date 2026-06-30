export interface CustomizerOption {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  icon?: string;
  isExtra?: boolean;
}

export const OCCASIONS: CustomizerOption[] = [
  { id: 'birthday', name: 'Birthday', description: 'Fun and celebratory', price: 0, icon: 'Cake' },
  { id: 'anniversary', name: 'Anniversary', description: 'Romantic milestones', price: 0, icon: 'Heart' },
  { id: 'wedding', name: 'Wedding', description: 'Grand and elegant', price: 0, icon: 'Church' },
  { id: 'other', name: 'Other', description: 'Custom events', price: 0, icon: 'MoreHorizontal' }
];

export const SHAPES: CustomizerOption[] = [
  { 
    id: 'round', 
    name: 'Classic Round', 
    description: 'Timeless & Versatile', 
    price: 1200, 
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'heart', 
    name: 'Romance Heart', 
    description: 'Perfect for Two', 
    price: 1500, 
    image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'square', 
    name: 'Modern Square', 
    description: 'Sleek & Chic', 
    price: 1400, 
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=350&auto=format&fit=crop' 
  }
];

export const FLAVORS: CustomizerOption[] = [
  { 
    id: 'truffle', 
    name: 'Belgian Dark Truffle', 
    description: '85% Cocoa intensity with a silky finish.', 
    price: 0, 
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'vanilla', 
    name: 'Madagascar Vanilla', 
    description: 'Infused with premium Bourbon vanilla pods.', 
    price: 450, 
    image: 'https://images.unsplash.com/photo-1464305795204-6f5bfee7afd6?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'pistachio', 
    name: 'Exotic Pistachio', 
    description: 'Heritage saffron from Kashmir & roasted nuts.', 
    price: 850, 
    image: 'https://images.unsplash.com/photo-1534432127792-6ee29f6d6120?q=80&w=350&auto=format&fit=crop' 
  }
];

export const CREAMS: CustomizerOption[] = [
  { id: 'ganache', name: 'Whipped Ganache', description: 'Velvety air-whipped chocolate for a cloud-like texture.', price: 300 },
  { id: 'buttercream', name: 'Silky Buttercream', description: 'Classic, smooth-as-silk traditional frosting.', price: 0 },
  { id: 'compote', name: 'Fresh Fruit Compote', description: 'Zesty seasonal berries cooked into a thick, natural syrup.', price: 500 }
];

export const THEMES: CustomizerOption[] = [
  { 
    id: 'minimalist', 
    name: 'Minimalist', 
    description: 'Clean lines & subtle elegance', 
    price: 800, 
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'floral', 
    name: 'Floral', 
    description: 'Romantic botanical designs', 
    price: 1000, 
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13636?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'abstract', 
    name: 'Abstract', 
    description: 'Modern artistic expressions', 
    price: 1200, 
    image: 'https://images.unsplash.com/photo-1562266648-9dfc972bd388?q=80&w=350&auto=format&fit=crop' 
  },
  { 
    id: 'character', 
    name: 'Character', 
    description: 'Whimsical & playful themes', 
    price: 1500, 
    image: 'https://images.unsplash.com/photo-1532117892888-f99347574484?q=80&w=350&auto=format&fit=crop' 
  }
];
