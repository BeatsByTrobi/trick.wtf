import {
  BookOpen,
  Box,
  Code2,
  Globe,
  Link2,
  Mail,
  MessageCircle,
  Music,
  Play,
  Terminal,
  Tv,
} from "lucide-react";

export function LinkIcon({ icon, className = "h-4 w-4" }: { icon: string | null; className?: string }) {
  switch (icon?.toLowerCase()) {
    case "music":
      return <Music className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "play":
      return <Play className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "mail":
      return <Mail className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "code":
      return <Code2 className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "terminal":
      return <Terminal className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "book":
      return <BookOpen className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "tv":
      return <Tv className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "box":
      return <Box className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "message":
      return <MessageCircle className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "globe":
      return <Globe className={className} strokeWidth={1.5} aria-hidden="true" />;
    default:
      return <Link2 className={className} strokeWidth={1.5} aria-hidden="true" />;
  }
}
