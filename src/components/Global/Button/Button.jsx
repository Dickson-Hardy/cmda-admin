import { classNames } from "~/utilities/classNames";
import Loading from "../Loading/Loading";

const Button = ({
  children,
  label,
  loading,
  isLoading,
  loadingText,
  type = "button",
  variant = "filled", // outlined, text
  large, // for larger size
  small,
  disabled,
  color = "primary", // primary, tertiary, secondary, error
  className,
  icon,
  iconClassName,
  onClick = () => {},
  ...buttonProps
}) => {
  loading = Boolean(loading || isLoading);
  const getColorStyles = () => {
    switch (color) {
      case "primary":
        return {
          filled: "bg-primary text-white hover:bg-primaryDark disabled:hover:bg-primary",
          outlined: "bg-transparent text-primary border-[1.5px] border-primary hover:bg-onPrimary disabled:hover:bg-transparent",
          text: "bg-transparent text-primary hover:bg-onPrimary disabled:hover:bg-transparent",
        };
      case "tertiary":
        return {
          filled: "bg-tertiary text-white hover:bg-tertiaryContainer disabled:hover:bg-tertiary",
          outlined: "bg-transparent text-tertiary border-[1.5px] border-tertiary hover:bg-onTertiary disabled:hover:bg-transparent",
          text: "bg-transparent text-tertiary hover:bg-onTertiary disabled:hover:bg-transparent",
        };
      case "secondary":
        return {
          filled: "bg-secondary text-white hover:bg-secondaryContainer disabled:hover:bg-secondary",
          outlined: "bg-transparent text-secondary border-[1.5px] border-secondary hover:bg-onSecondary disabled:hover:bg-transparent",
          text: "bg-transparent text-secondary hover:bg-onSecondary disabled:hover:bg-transparent",
        };
      case "error":
        return {
          filled: "bg-error text-white hover:bg-error/90 disabled:hover:bg-error",
          outlined: "bg-transparent text-error border-[1.5px] border-error hover:bg-error/20 disabled:hover:bg-transparent",
          text: "bg-transparent text-error hover:bg-error/20 disabled:hover:bg-transparent",
        };
      default:
        return {
          filled: "bg-ink text-white hover:bg-ink/90 disabled:hover:bg-ink",
          outlined: "bg-transparent text-ink border-[1.5px] border-ink hover:bg-ink/10 disabled:hover:bg-transparent",
          text: "bg-transparent text-ink hover:bg-ink/10 disabled:hover:bg-transparent",
        };
    }
  };

  const colorStyles = getColorStyles();

  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classNames(
        "inline-flex max-w-full justify-center items-center gap-2.5 rounded-lg font-medium text-center leading-5",
        large ? "min-h-12 py-3 px-6 text-sm" : small ? "min-h-8 py-1.5 px-3 text-xs" : "min-h-10 py-2.5 px-5 text-sm",
        variant === "filled" && colorStyles.filled,
        (variant === "outlined" || variant === "outline") && colorStyles.outlined,
        variant === "text" && colorStyles.text,
        "disabled:cursor-not-allowed",
        disabled && "bg-opacity-50",
        "focus:ring-4 focus:outline-none hover:bg-opacity-90 transition-all duration-150",
        color === "error"
          ? "focus:ring-error/20"
          : color === "secondary"
            ? "focus:ring-secondary/20"
            : color === "tertiary"
              ? "focus:ring-tertiary/20"
              : "focus:ring-primary/20",
        className
      )}
      onClick={onClick}
    >
      {loading ? (
        <Loading height={20} width={20} />
      ) : (
        <>
          {icon && <span className={classNames("shrink-0 text-base", iconClassName)}>{icon}</span>}
          <span className="min-w-0 break-words">{children || label}</span>
        </>
      )}
      {loading && loadingText ? loadingText : null}
    </button>
  );
};

export default Button;
