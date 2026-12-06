// Akkad-manufactured motorcycles & scooters catalog.
// Add photos, colors, and specs for each Akkad model here.

export interface AkkadSpecGroup {
  title: string;
  rows: [string, string][];
}

export interface AkkadModel {
  slug: string;
  name: string;
  style: string;
  engine: string;
  engineCc: number;
  slogan: string;
  description: string;
  image: string;
  images: string[];
  badge?: string;
  specs: AkkadSpecGroup[];
}

export const AKKAD_STYLES = ['Scooter', 'Commuter', 'Sport', 'Utility'];

export const AKKAD_MODELS: AkkadModel[] = [
  {
    slug: 'sweet-akkad-125',
    name: 'Sweet Akkad 125',
    style: 'Scooter',
    engine: '125cc',
    engineCc: 125,
    slogan: 'Compact, Economical Everyday City Scooter',
    description:
      'Manufactured by Akkad for effortless daily city commuting in Lebanon — lightweight handling, low fuel consumption, comfortable seating, and affordable genuine parts availability nationwide.',
    image: '/logo.jpg',
    images: [],
    badge: 'AKKAD BRAND',
    specs: [
      {
        title: 'Power System',
        rows: [
          ['Engine Type', '4-stroke, Single Cylinder'],
          ['Displacement', '125 cc'],
          ['Cooling System', 'Air-Cooled'],
          ['Transmission', 'Automatic C.V.T.'],
        ],
      },
      {
        title: 'Chassis & Brakes',
        rows: [
          ['Frame', 'Compact Urban Step-Through'],
          ['Front Brake', 'Disc Brake'],
          ['Rear Brake', 'Drum Brake'],
        ],
      },
      {
        title: 'Electric & Comfort',
        rows: [
          ['Starting System', 'Electric Starter & Kick-Start'],
          ['Storage', 'Under-Seat Compartment & Front Hook'],
          ['Support', 'Genuine Akkad Parts Available Nationwide'],
        ],
      },
    ],
  },
  {
    slug: 'akkad-v150',
    name: 'Akkad V150',
    style: 'Scooter',
    engine: '150cc',
    engineCc: 150,
    slogan: 'Popular 150cc Power & Everyday Reliability',
    description:
      'One of Lebanon’s most recognized 150cc scooters, built by Akkad for strong hill-climbing performance, reliable daily commuting, and easy maintenance with full spare parts support.',
    image: '/logo.jpg',
    images: [],
    badge: 'BEST SELLER',
    specs: [
      {
        title: 'Power System',
        rows: [
          ['Engine Type', '4-stroke, Single Cylinder'],
          ['Displacement', '150 cc'],
          ['Cooling System', 'Air-Cooled'],
          ['Transmission', 'Automatic C.V.T.'],
        ],
      },
      {
        title: 'Chassis & Brakes',
        rows: [
          ['Frame', 'Flat Floorboard Urban Chassis'],
          ['Front Brake', 'Hydraulic Disc Brake'],
          ['Rear Brake', 'Drum Brake'],
        ],
      },
      {
        title: 'Electric & Comfort',
        rows: [
          ['Starting System', 'Electric Starter & Kick-Start'],
          ['Seating', 'Dual Padded Seat with Grab Handle'],
          ['Support', 'Genuine Akkad Parts Available Nationwide'],
        ],
      },
    ],
  },
  {
    slug: 'akkad-part',
    name: 'Akkad Part',
    style: 'Commuter',
    engine: '125cc / 150cc',
    engineCc: 150,
    slogan: 'Built Tough for Daily Work & Delivery',
    description:
      'Practical, durable Akkad-manufactured motorcycle engineered for everyday work, delivery, and long-lasting reliability on Lebanese roads.',
    image: '/logo.jpg',
    images: [],
    badge: 'AKKAD BRAND',
    specs: [
      {
        title: 'Power System',
        rows: [
          ['Engine Type', '4-stroke, Single Cylinder'],
          ['Displacement', '125 cc / 150 cc'],
          ['Cooling System', 'Air-Cooled'],
        ],
      },
      {
        title: 'Chassis & Utility',
        rows: [
          ['Design', 'Heavy-Duty Commuter & Utility'],
          ['Maintenance', 'Low Running Cost & Easy Servicing'],
        ],
      },
      {
        title: 'Support & Availability',
        rows: [
          ['Starting System', 'Electric & Kick-Start'],
          ['Availability', 'Retail & Wholesale (B2B) Across Lebanon'],
        ],
      },
    ],
  },
];
