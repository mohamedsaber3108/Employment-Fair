import { forwardRef, type ButtonHTMLAttributes, type ComponentType } from "react";
import { motion } from "framer-motion";
import { Loader2, type LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "ghost-light"
  | "danger"
  | "gold";
type Size = "sm" | "md" | "lg";

interface UsamButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leftIcon?: ComponentType<LucideProps>;
  rightIcon?: ComponentType<LucideProps>;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-usam-primary text-white hover:bg-usam-primary-hover shadow-usam-sm",
  secondary:
    "border border-usam-primary text-usam-primary bg-transparent hover:bg-usam-primary/5",
  ghost:
    "bg-transparent text-usam-primary hover:bg-usam-primary/5",
  "ghost-light":
    "bg-transparent text-white hover:bg-white/10",
  danger:
    "bg-usam-error text-white hover:opacity-90",
  gold:
    "bg-usam-gold text-usam-text-primary hover:opacity-90 shadow-usam-sm",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5 rounded-md",
  md: "h-10 px-4 text-base gap-2 rounded-lg",
  lg: "h-12 px-6 text-lg gap-2.5 rounded-lg",
};

export const UsamButton = forwardRef<HTMLButtonElement, UsamButtonProps>(
  function UsamButton(
    {
      variant = "primary",
      size = "md",
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      loading,
      fullWidth,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const iconSize = size === "sm" ? 14 : size === "md" ? 16 : 18;
    return (
      <motion.button
        ref={ref}
        whileHover={!disabled && !loading ? { scale: 1.02 } : undefined}
        whileTap={!disabled && !loading ? { scale: 0.97 } : undefined}
        transition={{ duration: 0.15 }}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-medium font-sans transition-shadow",
          "disabled:cursor-not-allowed disabled:opacity-50",
          VARIANT[variant],
          SIZE[size],
          fullWidth && "w-full",
          className,
        )}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {loading ? (
          <Loader2 size={iconSize} className="animate-spin" />
        ) : (
          <>
            {LeftIcon && <LeftIcon size={iconSize} />}
            {children}
            {RightIcon && <RightIcon size={iconSize} />}
          </>
        )}
      </motion.button>
    );
  },
);
