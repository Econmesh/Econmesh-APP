import {
  Building2,
  CreditCard,
  Handshake,
  Headphones,
  LayoutDashboard,
  Sparkles,
  MessageCircle,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";

export type DashboardNavItem = {
  href: Route;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
};

export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Início", icon: LayoutDashboard },
  {
    href: "/dashboard/empresas",
    label: "Empresa",
    shortLabel: "Empresa",
    icon: Building2,
  },
  {
    href: "/dashboard/oportunidades",
    label: "Oportunidades",
    shortLabel: "Oportun.",
    icon: Target,
  },
  {
    href: "/dashboard/conversas",
    label: "Conversas",
    shortLabel: "Conversas",
    icon: MessageCircle,
  },
  { href: "/dashboard/acordos", label: "Acordos", shortLabel: "Acordos", icon: Handshake },
  { href: "/dashboard/assinatura", label: "Assinatura", shortLabel: "Plano", icon: CreditCard },
  { href: "/dashboard/suporte", label: "Suporte", shortLabel: "Suporte", icon: Headphones },
  {
    href: "/dashboard/agente-dmc",
    label: "Agente DMC",
    shortLabel: "DMC",
    icon: Sparkles,
  },
];

export function isDashboardNavActive(pathname: string, href: Route): boolean {
  if (href === "/dashboard") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
