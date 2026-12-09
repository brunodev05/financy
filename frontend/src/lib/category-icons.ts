import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingCart,
  Tag,
  Ticket,
  ToolCase,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

/**
 * Icones que uma categoria pode usar, na mesma ordem da lista aceita pela API.
 * Os nomes seguem o pacote de icones do layout (Lucide).
 */
export const CATEGORY_ICONS = {
  tag: Tag,
  wallet: Wallet,
  'piggy-bank': PiggyBank,
  'briefcase-business': BriefcaseBusiness,
  'receipt-text': ReceiptText,
  utensils: Utensils,
  'shopping-cart': ShoppingCart,
  'car-front': CarFront,
  house: House,
  'heart-pulse': HeartPulse,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  gift: Gift,
  ticket: Ticket,
  'paw-print': PawPrint,
  'tool-case': ToolCase,
  'baggage-claim': BaggageClaim,
} satisfies Record<string, LucideIcon>

export type CategoryIconName = keyof typeof CATEGORY_ICONS

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS) as CategoryIconName[]

export const DEFAULT_CATEGORY_ICON: CategoryIconName = 'tag'

/** Resolve o nome vindo da API; um nome desconhecido cai no icone padrao. */
export function getCategoryIcon(name: string | null | undefined): LucideIcon {
  return CATEGORY_ICONS[name as CategoryIconName] ?? CATEGORY_ICONS[DEFAULT_CATEGORY_ICON]
}
