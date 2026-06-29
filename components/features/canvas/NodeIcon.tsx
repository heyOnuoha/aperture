import { FC } from "react";
import {
  BarChart3,
  Box,
  Cloud,
  Database,
  DoorOpen,
  ExternalLink,
  HardDrive,
  KeyRound,
  ListOrdered,
  type LucideIcon,
  Monitor,
  Scale,
  Zap,
} from "lucide-react";
import { NodeType } from "@/interfaces/node.interface";

/** Lucide icon per node type (open-source MIT/ISC set; uses currentColor). */
const ICONS: Record<NodeType, LucideIcon> = {
  client: Monitor,
  cdn: Cloud,
  loadbalancer: Scale,
  gateway: DoorOpen,
  auth: KeyRound,
  service: Box,
  cache: Zap,
  queue: ListOrdered,
  database: Database,
  storage: HardDrive,
  analytics: BarChart3,
  external: ExternalLink,
};

export const NodeIcon: FC<{ type: NodeType; size?: number; className?: string }> = ({ type, size = 16, className }) => {
  const Icon = ICONS[type] ?? Box;
  return <Icon size={size} strokeWidth={2} className={className} />;
};
