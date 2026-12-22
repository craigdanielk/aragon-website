import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type CardProps<T extends ElementType = "div"> = {
  as?: T;
  /** `raised` for the thing you work on, `sunken` for background detail, `agent` inside a data-agent scope. */
  tone?: "raised" | "sunken" | "agent";
  padding?: "none" | "sm" | "md" | "lg";
  /** Lifts on hover. Use only when the whole card is one link or button. */
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

const tones = {
  raised: "bg-raised shadow-raised",
  sunken: "bg-sunken",
  agent: "bg-agent-soft",
};
const paddings = { none: "", sm: "p-4", md: "p-6", lg: "p-6 sm:p-8" };

/** Depth comes from the surface and its shadow. Cards have no border. */
export function Card<T extends ElementType = "div">({
  as,
  tone = "raised",
  padding = "md",
  interactive,
  className,
  ...rest
}: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      className={cx(
        "rounded-panel",
        tones[tone],
        paddings[padding],
        interactive && "transition-shadow duration-quick hover:shadow-hover",
        className,
      )}
      {...rest}
    />
  );
}
