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
  Sparkles,
  Terminal,
  Tv,
} from "lucide-react";

export function LinkIcon({ icon, className = "h-4 w-4" }: { icon: string | null; className?: string }) {
  switch (icon?.toLowerCase()) {
    case "music":
      return <Music className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "play":
      return <Play className={className} aria-hidden="true" />;
    case "mail":
      return <Mail className={className} aria-hidden="true" />;
    case "code":
      return <Code2 className={className} aria-hidden="true" />;
    case "terminal":
      return <Terminal className={className} aria-hidden="true" />;
    case "book":
      return <BookOpen className={className} aria-hidden="true" />;
    case "tv":
      return <Tv className={className} aria-hidden="true" />;
    case "box":
      return <Box className={className} aria-hidden="true" />;
    case "message":
      return <MessageCircle className={className} aria-hidden="true" />;
    case "globe":
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}
