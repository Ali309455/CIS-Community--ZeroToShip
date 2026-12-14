"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Command } from "cmdk";
import { Check, ChevronDown, Plus, Search } from "lucide-react";

const trigger =
  "pb-control flex items-center justify-between gap-2 w-full px-3 h-11 rounded-lg text-sm text-left cursor-pointer";
const panel = "pb-pop z-[60] rounded-xl bg-white border p-1 shadow-xl";
const item =
  "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm cursor-pointer select-none outline-none data-[highlighted]:bg-tint data-[selected=true]:bg-tint";

export function Select({
  value,
  onChange,
  options,
  label,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  label: string;
  className?: string;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onChange}>
      <SelectPrimitive.Trigger aria-label={label} className={`${trigger} ${className}`}>
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon>
          <ChevronDown size={15} className="text-muted-text" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} className={`${panel} min-w-[var(--radix-select-trigger-width)]`}>
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item key={option} value={option} className={item}>
                <SelectPrimitive.ItemText>{option}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check size={14} className="text-signal" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

/** Searchable dropdown that also accepts a value that is not in the list. */
export function Combobox({
  value,
  onChange,
  options,
  label,
  placeholder = "Choose or type",
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  label: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const typed = query.trim();
  const isNew = typed !== "" && !options.some((o) => o.toLowerCase() === typed.toLowerCase());
  const matches = options.filter((o) => o.toLowerCase().includes(typed.toLowerCase()));

  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setQuery("");
      }}
    >
      <Popover.Trigger asChild>
        <button type="button" aria-label={label} className={trigger}>
          <span className={`truncate ${value ? "" : "text-muted-text"}`}>{value || placeholder}</span>
          <ChevronDown size={15} className="text-muted-text shrink-0" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} className={`${panel} w-[max(16rem,var(--radix-popover-trigger-width))]`}>
          <Command shouldFilter={false} label={label}>
            <div className="flex items-center gap-2 px-3 border-b mb-1">
              <Search size={14} className="text-muted-text" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                maxLength={64}
                placeholder="Search or add your own"
                className="w-full h-10 text-sm outline-none! bg-transparent"
              />
            </div>
            <Command.List className="max-h-56 overflow-y-auto">
              {matches.map((option) => (
                <Command.Item key={option} value={option} onSelect={() => pick(option)} className={item}>
                  {option}
                  {option === value && <Check size={14} className="text-signal" />}
                </Command.Item>
              ))}
              {isNew && (
                <Command.Item value={`new:${typed}`} onSelect={() => pick(typed)} className={item}>
                  <span className="flex items-center gap-2">
                    <Plus size={14} className="text-signal" /> Add “{typed}”
                  </span>
                </Command.Item>
              )}
              {!isNew && matches.length === 0 && <p className="px-3 py-2 text-sm text-muted-text">Type to add a skill.</p>}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
