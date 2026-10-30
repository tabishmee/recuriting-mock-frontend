"use client";

import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { CheckboxMark } from "./checkbox";

export const DropdownMenu = MenuPrimitive.Root;
export const DropdownMenuTrigger = MenuPrimitive.Trigger;

const itemClassName =
  "flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-ink outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent-soft [&_svg]:size-4 [&_svg]:text-ink-muted";

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = "end",
  ...props
}: ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          "z-50 min-w-48 overflow-hidden rounded-lg border border-border bg-surface p-1 shadow-pop origin-(--radix-dropdown-menu-content-transform-origin) data-[state=closed]:animate-floating-out data-[state=open]:animate-floating-in",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({
  className,
  tone = "default",
  ...props
}: ComponentProps<typeof MenuPrimitive.Item> & { tone?: "default" | "danger" }) {
  return (
    <MenuPrimitive.Item
      className={cn(itemClassName, tone === "danger" && "text-danger [&_svg]:text-danger", className)}
      {...props}
    />
  );
}

/** Checkbox row that keeps the menu open so several options can be toggled in a row. */
export function DropdownMenuCheckboxItem({
  className,
  checked,
  children,
  ...props
}: Omit<ComponentProps<typeof MenuPrimitive.CheckboxItem>, "checked"> & { checked: boolean }) {
  return (
    <MenuPrimitive.CheckboxItem
      checked={checked}
      onSelect={(event) => event.preventDefault()}
      className={cn(itemClassName, className)}
      {...props}
    >
      <CheckboxMark checked={checked} />
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return (
    <MenuPrimitive.Label
      className={cn("px-2 pt-1.5 pb-1 text-xs font-semibold text-ink-subtle", className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}
