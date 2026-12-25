"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { Check, ChevronDown, Search } from "lucide-react";
import { OTHER_UNIVERSITY, normalizeUniversityText, searchUniversities } from "@/lib/universities";

const trigger =
  "pb-control flex items-center justify-between gap-2 w-full px-3 text-left cursor-pointer";
const panel = "pb-pop z-[60] bg-surface text-ink border p-1 shadow-xl";
const item =
  "flex items-center justify-between gap-3 px-3 py-2 text-sm cursor-pointer select-none outline-none data-[highlighted]:bg-raise data-[selected=true]:bg-raise";

/**
 * Fixed, searchable university dropdown. Typing only filters the HEC-recognised
 * Karachi list (and its aliases); users cannot save an arbitrary spelling.
 */
export function UniversitySelect({
  value,
  onChange,
  label = "University",
  placeholder = "Search your university",
  className = "h-12 text-sm",
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const matches = searchUniversities(query);
  const normalizedQuery = normalizeUniversityText(query);
  const showOther =
    normalizedQuery === "" ||
    matches.length === 0 ||
    normalizedQuery.includes("other") ||
    normalizedQuery.includes("not listed");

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
        <button id={id} type="button" aria-label={label} className={`${trigger} ${className}`}>
          <span className={`truncate ${value ? "" : "text-muted-text"}`}>{value || placeholder}</span>
          <ChevronDown size={15} className="text-muted-text shrink-0" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className={`${panel} w-[max(18rem,var(--radix-popover-trigger-width))]`}
        >
          <Command shouldFilter={false} label={label}>
            <div className="flex items-center gap-2 px-3 border-b mb-1">
              <Search size={14} className="text-muted-text shrink-0" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                maxLength={64}
                placeholder="Search, e.g. NED or IBA"
                className="w-full h-10 text-sm outline-none! bg-transparent"
              />
            </div>
            <Command.List className="max-h-64 overflow-y-auto">
              {matches.length === 0 && (
                <p className="px-3 py-2 text-sm text-muted-text">
                  No university matches “{query.trim()}”. Choose Other (not listed) if yours isn&apos;t here.
                </p>
              )}
              {matches.map((option) => (
                <Command.Item key={option} value={option} onSelect={() => pick(option)} className={item}>
                  <span className="min-w-0 break-words">{option}</span>
                  {option === value && <Check size={14} className="text-signal shrink-0" />}
                </Command.Item>
              ))}
              {showOther && (
                <Command.Item value={OTHER_UNIVERSITY} onSelect={() => pick(OTHER_UNIVERSITY)} className={item}>
                  <span>{OTHER_UNIVERSITY}</span>
                  {value === OTHER_UNIVERSITY && <Check size={14} className="text-signal shrink-0" />}
                </Command.Item>
              )}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
