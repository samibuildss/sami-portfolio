type ProjectLinkButtonProps = {
  href?: string;
  label: string;
  variant: "primary" | "secondary";
  onClick?: () => void;
  prominent?: boolean;
};

export default function ProjectLinkButton({
  href,
  label,
  variant,
  onClick,
  prominent = false,
}: ProjectLinkButtonProps) {
  const className = prominent
    ? "btn-project"
    : variant === "primary"
      ? "btn-primary"
      : "btn-secondary";

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {label}
      </button>
    );
  }

  if (!href || href === "#") {
    return null;
  }

  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className={className}
    >
      {label}
    </a>
  );
}
