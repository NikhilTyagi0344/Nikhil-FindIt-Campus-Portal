import {
  Backpack,
  BookOpen,
  Dumbbell,
  IdCard,
  KeyRound,
  Laptop,
  Package,
  Watch,
} from 'lucide-react';

const ICON_MAP = {
  Electronics: Laptop,
  'ID Cards & Documents': IdCard,
  'Books & Notes': BookOpen,
  'Keys & Wallets': KeyRound,
  'Accessories & Wearables': Watch,
  'Bags & Luggage': Backpack,
  'Sports & Lab Gear': Dumbbell,
  Other: Package,
};

/**
 * Resolves each campus item category to a matching Lucide icon component.
 */
export default function CategoryIcon({ category, className = 'h-4 w-4' }) {
  const Icon = ICON_MAP[category] || Package;
  return <Icon className={className} aria-hidden="true" />;
}
