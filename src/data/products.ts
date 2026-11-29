// The catalogue. Images live in public/images. Prices are whole Ghana cedis.

export type Category = 'desk' | 'audio' | 'power' | 'wearables'

export const categories: { key: Category; label: string; image: string; blurb: string }[] = [
  { key: 'desk', label: 'Desk', image: '/images/lamp.jpg', blurb: 'Lamps, stands and keyboards' },
  { key: 'audio', label: 'Audio', image: '/images/speaker.jpg', blurb: 'Earbuds and speakers' },
  { key: 'power', label: 'Power', image: '/images/bank.jpg', blurb: 'Banks and chargers' },
  { key: 'wearables', label: 'Wearables', image: '/images/watch.jpg', blurb: 'Watches and fitness tracking' },
]

export const categoryLabels: Record<Category, string> = {
  desk: 'Desk',
  audio: 'Audio',
  power: 'Power',
  wearables: 'Wearables',
}

export interface Product {
  id: string
  slug: string
  name: string
  price: number
  compareAt?: number
  category: Category
  image: string
  badge?: 'New' | 'Bestseller' | 'Low stock'
  short: string
  description: string
  details: string[]
  specifications: string
  options?: { name: string; values: string[] }
  featured?: boolean
}

export const products: Product[] = [
  {
    id: 'p1',
    slug: 'desk-lamp',
    name: 'Desk Lamp',
    price: 320,
    category: 'desk',
    image: '/images/lamp.jpg',
    badge: 'Bestseller',
    short: 'Warm, adjustable light for a small desk',
    description:
      'A slim lamp that tilts where you need it and dims down for the evening. Warm light, no flicker, and a base small enough to sit beside a laptop.',
    details: ['Three brightness levels', 'Adjustable arm and head', 'Warm 3000 K light', 'USB-C powered, adapter included'],
    specifications: 'Matte metal body. 1.8 m cable. One year warranty.',
    featured: true,
  },
  {
    id: 'p2',
    slug: 'wireless-earbuds',
    name: 'Wireless Earbuds',
    price: 480,
    category: 'audio',
    image: '/images/buds.jpg',
    badge: 'New',
    short: 'Earbuds with a pocket charging case',
    description:
      'Pair once and they connect when you open the case. Four hours a charge, most of a day with the case, and a cable in the box.',
    details: ['Up to 4 hours listening, 20 with the case', 'Touch controls for calls and music', 'Ear tips in three sizes', 'USB-C charging case'],
    specifications: 'Charging case and USB-C cable included. One year warranty.',
    featured: true,
  },
  {
    id: 'p3',
    slug: 'laptop-stand',
    name: 'Laptop Stand',
    price: 190,
    category: 'desk',
    image: '/images/stand.jpg',
    short: 'Raises the screen to eye level',
    description:
      'An aluminium stand that lifts a laptop to eye level, so long days do not end in a stiff neck. Folds flat enough for a bag.',
    details: ['Fits 11 to 17 inch laptops', 'Six height positions', 'Silicone pads, no scratches', 'Folds flat for travel'],
    specifications: 'Anodised aluminium. Holds up to 10 kg. One year warranty.',
    featured: true,
  },
  {
    id: 'p4',
    slug: 'power-bank',
    name: 'Power Bank',
    price: 280,
    category: 'power',
    image: '/images/bank.jpg',
    badge: 'Bestseller',
    short: '10,000 mAh for two full phone charges',
    description:
      'Enough for two full phone charges, with two ports so a friend can plug in too. Charges the bank itself in about three hours.',
    details: ['10,000 mAh capacity', 'One USB-C and one USB-A port', '18 W fast charging', 'Four-dot charge indicator'],
    specifications: 'Aluminium shell. USB-C cable included. One year warranty.',
    featured: true,
  },
  {
    id: 'p5',
    slug: 'fast-charger',
    name: '65 W Charger',
    price: 160,
    category: 'power',
    image: '/images/charger.jpg',
    short: 'One small brick for phone and laptop',
    description:
      'A single compact adapter that charges a laptop, a phone and earbuds from two ports. Folding pins, so it travels without snagging a bag.',
    details: ['65 W total output', 'Two USB-C ports', 'Folding pins', 'Charges a phone to half in 30 minutes'],
    specifications: 'Foldable plug, 1.5 m USB-C cable included. One year warranty.',
  },
  {
    id: 'p6',
    slug: 'usb-c-hub',
    name: 'USB-C Hub',
    price: 260,
    category: 'desk',
    image: '/images/hub.jpg',
    short: 'Seven ports from one cable',
    description:
      'Adds the ports a thin laptop leaves out: HDMI for a monitor, USB for a mouse, and a card reader for a camera.',
    details: ['4K HDMI output', 'Three USB-A ports', 'SD and microSD readers', '100 W pass-through charging'],
    specifications: 'Aluminium body, 15 cm braided cable. One year warranty.',
  },
  {
    id: 'p7',
    slug: 'mechanical-keyboard',
    name: 'Mechanical Keyboard',
    price: 650,
    category: 'desk',
    image: '/images/keyboard.jpg',
    badge: 'New',
    short: 'Compact keyboard that types like it should',
    description:
      'A 75 percent layout with tactile switches, so there is more room for the mouse. Bluetooth for three devices and a cable when the battery runs low.',
    details: ['75 percent layout, hot-swappable switches', 'Bluetooth for three devices, USB-C too', 'Backlight with six levels', 'Up to four weeks per charge'],
    specifications: 'Aluminium top plate. USB-C cable and key puller included. One year warranty.',
    featured: true,
  },
  {
    id: 'p8',
    slug: 'wireless-speaker',
    name: 'Wireless Speaker',
    price: 720,
    category: 'audio',
    image: '/images/speaker.jpg',
    badge: 'Bestseller',
    short: 'Room-filling sound in a small box',
    description:
      'Loud enough for a living room and small enough for a shelf. Twelve hours of playback, and a strap if you take it outside.',
    details: ['30 W output with a passive radiator', 'Up to 12 hours of playback', 'Bluetooth 5.3, pairs with a second speaker', 'Splash resistant'],
    specifications: 'Fabric cover, USB-C cable and strap included. One year warranty.',
    featured: true,
  },
  {
    id: 'p9',
    slug: 'smartwatch',
    name: 'Smartwatch',
    price: 890,
    category: 'wearables',
    image: '/images/watch.jpg',
    short: 'Fitness and messages on your wrist',
    description:
      'Tracks workouts, sleep and heart rate, and shows messages without reaching for your phone. The strap swaps out in seconds.',
    details: ['1.4 inch AMOLED display', 'Heart rate, sleep and workout tracking', 'Water resistant to 50 m', 'Up to 10 days of battery', 'Pairs with iPhone and Android'],
    specifications: 'Aluminium case, two straps and a magnetic charging cable. One year warranty.',
    featured: true,
  },
]

export const bySlug = (slug: string) => products.find((p) => p.slug === slug)
export const featured = products.filter((p) => p.featured)
