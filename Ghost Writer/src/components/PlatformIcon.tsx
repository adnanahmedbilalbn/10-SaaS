import { Linkedin, Twitter } from "lucide-react";
import type { Platform } from "@/types";

export function PlatformIcon({ platform, size = 16 }: { platform: Platform; size?: number }) {
  if (platform === "linkedin") {
    return <Linkedin size={size} className="text-ink" />;
  }
  return <Twitter size={size} className="text-ink" />;
}
