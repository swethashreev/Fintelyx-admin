import {
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  Gauge,
  Landmark,
  Receipt,
  ScrollText,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react'

const ICON_MAP = {
  User,
  Wallet,
  Receipt,
  Landmark,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  Target,
  Gauge,
  ScrollText,
  FileCheck2,
}

export default function SectionIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICON_MAP[name] || User
  return <Icon className={className} aria-hidden="true" />
}
