import { ultraStyles, type UltraElementProps } from "ultra-light-js";
import { bound } from "../../ui/bound";

export type ButtonVariant = "primary" | "ranked" | "friends" | "gold" | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

const buttonStyles = ultraStyles(`
  .base {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-sizing: border-box;
    font-family: var(--display-face);
    font-weight: 700;
    text-transform: uppercase;
    color: #fff;
    text-shadow: var(--text-shadow);
    background: var(--ff-gradient-dark);
    border: 3px solid #fff;
    border-radius: 50px;
    box-shadow: 0 2px 16px 1px rgba(0, 0, 0, 0.5);
  }
  .sm {
    gap: 4px;
    padding: 4px 12px;
    font-size: .85rem;
    letter-spacing: .06em;
    border: 2px solid #fff;
    box-shadow: none;
    text-shadow: none;
  }
  .md {
    height: 44px;
    padding: 0 18px;
    font-size: 1.1rem;
    letter-spacing: .08em;
  }
  .lg {
    height: 50px;
    padding: 0 10px;
    font-size: 1.3rem;
    letter-spacing: .08em;
  }
  .full {
    width: 100%;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .ranked {
    background: linear-gradient(180deg, #ff5a4d 0%, #d4141c 55%, #8a0a12 100%);
    border: 3px solid #ffd0c8;
    box-shadow: 0 2px 16px 1px rgba(0, 0, 0, 0.5), 0 0 22px 2px rgba(255, 40, 40, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  }
  .friends {
    background: linear-gradient(180deg, #4fe0c4 0%, #14a58a 55%, #0a6657 100%);
    border: 3px solid #c8fff2;
    box-shadow: 0 2px 16px 1px rgba(0, 0, 0, 0.5), 0 0 22px 2px rgba(40, 220, 190, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  }
  .gold {
    color: #3a2500;
    text-shadow: 0 1px 0 rgba(255, 240, 180, 0.7);
    background: linear-gradient(180deg, #fff3b0 0%, #ffd23f 35%, #e0a100 70%, #a86f00 100%);
    border: 3px solid #fff1b8;
    box-shadow: 0 2px 16px 1px rgba(0, 0, 0, 0.5), 0 0 22px 2px rgba(255, 196, 40, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }
  .ghost {
    background: transparent;
    border: 2px solid rgba(255, 255, 255, .55);
    box-shadow: none;
    text-shadow: none;
  }
`);

export interface ButtonProps extends Pick<
  UltraElementProps,
  "attributes" | "className" | "onMount" | "trigger"
> {
  label?: string | (() => string);
  icon?: Node;
  iconAfter?: Node;
  onClick?: (e: Event) => void;
  type?: "button" | "submit";
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  grow?: boolean;
  disabled?: boolean | (() => boolean);
  ariaLabel?: string;
}

export function setButtonDisabled(node: HTMLElement, disabled: boolean) {
  (node as HTMLButtonElement).disabled = disabled;
  node.style.opacity = disabled ? ".5" : "1";
}

const VARIANT_CLASS: Partial<Record<ButtonVariant, string>> = {
  ranked: buttonStyles.ranked,
  friends: buttonStyles.friends,
  gold: buttonStyles.gold,
  ghost: buttonStyles.ghost,
};

export function Button({
  label,
  icon,
  iconAfter,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  grow = false,
  disabled = false,
  ariaLabel,
  attributes,
  className = [],
  onMount = [],
  trigger,
}: ButtonProps = {}) {
  
  const classes = [buttonStyles.base, buttonStyles[size]];
  
  const variantClass = VARIANT_CLASS[variant];
  
  if (variantClass) classes.push(variantClass);
  
  if (fullWidth) classes.push(buttonStyles.full);
  
  if (grow) classes.push(buttonStyles.grow);

  const boundDisabled = typeof disabled === "function" ? disabled : undefined;
  
  const boundStyle = boundDisabled
  ? () => {
      return `opacity:${boundDisabled() ? ".5" : "1"}`;
    }
  : undefined;

  return (
    <button
      type={type}
      className={[...classes, ...className]}
      aria-label={ariaLabel}
      {...attributes}
      onClick={onClick}
      disabled={boundDisabled}
      style={boundStyle && bound(boundStyle)}
      onMount={
        disabled === true
          ? [
              (node) => {
                return setButtonDisabled(node, true);
              },
              ...onMount,
            ]
          : onMount
      }
      trigger={trigger}
    >
      {icon}
      {label === undefined ? null : <span>{label}</span>}
      {iconAfter}
    </button>
  );
  
}
