import { Award, Bookmark, BookmarkCheck, Briefcase } from "lucide-react";
import { motion } from "framer-motion";
import type { Company } from "@/types";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge, type UsamBadgeVariant } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";

interface CompanyCardProps {
  company: Company;
  openRolesCount?: number;
  editionsParticipated?: number;
  saved?: boolean;
  onToggleSave?: () => void;
  onViewBooth?: () => void;
}

const TIER_LABEL: Record<Company["tier"], string> = {
  platinum: "Platinum Sponsor",
  premium: "Premium Sponsor",
  featured: "Featured",
  basic: "",
};

const TIER_VARIANT: Record<Company["tier"], UsamBadgeVariant> = {
  platinum: "platinum",
  premium: "gold",
  featured: "accent",
  basic: "outline",
};

const isUrl = (s?: string) => !!s && /^https?:/i.test(s);

export function CompanyCard({
  company,
  openRolesCount = 0,
  editionsParticipated = 1,
  saved,
  onToggleSave,
  onViewBooth,
}: CompanyCardProps) {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-2xl border border-usam-border bg-white shadow-usam-sm transition-shadow hover:shadow-usam-lg"
    >
      {/* Cover gradient */}
      <div className="relative h-20 bg-gradient-to-r from-usam-primary to-usam-primary-glow">
        {TIER_LABEL[company.tier] && (
          <div className="absolute right-3 top-3">
            <UsamBadge variant={TIER_VARIANT[company.tier]}>
              {TIER_LABEL[company.tier]}
            </UsamBadge>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Unsave company" : "Save company"}
          className="absolute left-3 top-3 rounded-full bg-white/90 p-1.5 text-usam-primary backdrop-blur hover:bg-white"
        >
          {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
        </button>
      </div>

      <div className="-mt-7 px-5 pb-5">
        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <UsamAvatar
            name={company.name}
            src={isUrl(company.logoUrl) ? company.logoUrl : undefined}
            size="lg"
            className="ring-4 ring-white"
          />
        </motion.div>

        <h3 className="mt-3 font-display text-base font-medium text-foreground">
          {company.name}
        </h3>
        <p className="text-sm text-muted-foreground">{company.industry}</p>

        <dl className="mt-3 space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Briefcase size={12} className="text-usam-primary" />
            <span>
              {openRolesCount} open position{openRolesCount === 1 ? "" : "s"} at this fair
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award size={12} className="text-usam-primary" />
            <span>Participating since edition {editionsParticipated}</span>
          </div>
        </dl>

        <div className="mt-4">
          <UsamButton variant="secondary" size="sm" onClick={onViewBooth}>
            View Booth
          </UsamButton>
        </div>
      </div>
    </motion.article>
  );
}
