"use client";

import { useState } from "react";
import { ClipboardPaste, Link2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}

export function UrlInput({
  value,
  onChange,
  placeholder,
  disabled,
}: UrlInputProps) {
  const [pasting, setPasting] = useState(false);

  async function handlePaste() {
    try {
      setPasting(true);
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
        toast.success("URL pasted from clipboard");
      } else {
        toast.error("Clipboard is empty");
      }
    } catch {
      toast.error("Could not read clipboard. Please paste manually.");
    } finally {
      setPasting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-2">
      <div className="relative flex-1">
        <Link2 className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <Input
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="h-14 rounded-xl border-slate-200 bg-slate-50/50 pl-12 pr-12 text-base shadow-sm transition-colors focus-visible:border-blue-400 focus-visible:bg-white focus-visible:ring-blue-200 sm:h-[3.75rem] sm:text-lg"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Clear URL"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handlePaste}
        disabled={disabled || pasting}
        className="h-14 w-full gap-2 rounded-xl border-slate-200 bg-white text-base font-medium text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:h-[3.75rem] sm:w-auto sm:px-6"
      >
        <ClipboardPaste className="h-5 w-5" />
        Paste URL
      </Button>
    </div>
  );
}