import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /** Numbers go right, so digits line up. */
  align?: "left" | "right";
  /** Hides the column on phones. Never hide the only place a fact appears. */
  hideOnMobile?: boolean;
  /** The cell that names the row. Defaults to the first column. */
  rowHeader?: boolean;
  className?: string;
}

export interface TableProps<T> extends Omit<ComponentPropsWithoutRef<"table">, "children"> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Read out by screen readers. Set `showCaption` to print it above the table too. */
  caption: string;
  showCaption?: boolean;
  /** Shown instead of rows when there are none. */
  empty?: ReactNode;
}

/** Scrolls sideways inside its own box when it runs out of room; the page never does. */
export function Table<T>({ columns, rows, rowKey, caption, showCaption, empty, className, ...rest }: TableProps<T>) {
  const headerIndex = Math.max(columns.findIndex((c) => c.rowHeader), 0);
  const cell = (c: Column<T>) =>
    cx("px-4", c.align === "right" ? "text-right tabular-nums" : "text-left", c.hideOnMobile && "max-sm:hidden", c.className);

  return (
    <div className="overflow-x-auto rounded-panel border border-line-strong bg-raised" tabIndex={0} role="region" aria-label={caption}>
      <table className={cx("w-full border-collapse text-small", className)} {...rest}>
        <caption className={showCaption ? "px-4 pt-4 pb-2 text-left text-body font-semibold" : "sr-only"}>{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx(cell(c), "h-10 font-medium text-fg-subtle whitespace-nowrap")}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors duration-quick hover:bg-sunken">
              {columns.map((c, i) => {
                const Cell = i === headerIndex ? "th" : "td";
                return (
                  <Cell
                    key={c.key}
                    scope={i === headerIndex ? "row" : undefined}
                    className={cx(cell(c), "h-11 py-2", i === headerIndex ? "font-medium text-fg" : "font-normal text-fg-muted")}
                  >
                    {c.render(row)}
                  </Cell>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-fg-muted">
                {empty ?? "Nothing here yet."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
