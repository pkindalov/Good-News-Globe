// src/components/CountrySelect.tsx
import React, { useMemo, useState } from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxButton,
  ComboboxOptions,
  ComboboxOption,
} from "@headlessui/react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { SORTED_COUNTRIES } from "@/data/countries";
import { Country, CountryProps } from "@/types/country";

const GLOBAL_OPTION: Country = { code: "global", name: "Global (All World)" };

const displayLabel = (country: Country | null): string => {
  if (!country) return "";
  if (country.code === "global") return country.name;
  return `${country.name} (${country.code.toUpperCase()})`;
};

export const CountrySelect: React.FC<CountryProps> = ({
  value,
  onChange,
  placeholder = "Type to search countries...",
  className = "",
}) => {
  const [query, setQuery] = useState("");

  const filteredCountries = useMemo(() => {
    if (!query.trim()) return SORTED_COUNTRIES;
    const q = query.toLowerCase();
    return SORTED_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [query]);

  const selectedObj: Country | null =
    value === "global"
      ? GLOBAL_OPTION
      : (SORTED_COUNTRIES.find((c) => c.code === value) ?? null);

  return (
    <Combobox
      value={selectedObj}
      onChange={(country: Country | null) => onChange(country?.code ?? "")}
    >
      <div className={`relative ${className}`}>
        <div className="relative w-full">
          <div className="flex items-center rounded-md bg-card border border-border/30 px-3 py-2">
            {selectedObj?.code === "global" ? (
              <Globe
                className="w-5 h-5 mr-3 text-muted-foreground shrink-0"
                aria-hidden="true"
              />
            ) : selectedObj ? (
              <span
                className={`fi fi-${selectedObj.code.toLowerCase()} text-lg mr-3`}
                aria-hidden="true"
              />
            ) : (
              <span className="w-6 mr-3" />
            )}

            <ComboboxInput
              className="flex-1 bg-transparent outline-none border-none placeholder:text-muted-foreground"
              displayValue={(country: Country | null) => displayLabel(country)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={selectedObj ? displayLabel(selectedObj) : placeholder}
            />

            <ComboboxButton className="ml-3">
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            </ComboboxButton>
          </div>
        </div>

        <ComboboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md bg-card/95 backdrop-blur-sm border border-border/30 py-1 shadow-lg">
          {/* Global option pinned at the top, always visible */}
          <ComboboxOption
            value={GLOBAL_OPTION}
            className="group flex items-center justify-between px-3 py-2 cursor-pointer text-sm border-b border-border/20 data-[active]:bg-accent/20"
          >
            <div className="flex items-center gap-3">
              <Globe
                className="w-5 h-5 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">{GLOBAL_OPTION.name}</span>
            </div>
            <Check className="w-4 h-4 text-success opacity-0 group-data-[selected]:opacity-100" />
          </ComboboxOption>

          {filteredCountries.length === 0 ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              No countries match &quot;{query}&quot;
            </div>
          ) : (
            filteredCountries.map((country) => (
              <ComboboxOption
                key={country.code}
                value={country}
                className="group flex items-center justify-between px-3 py-2 cursor-pointer text-sm data-[active]:bg-accent/20"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`fi fi-${country.code.toLowerCase()} text-xl`}
                    aria-hidden="true"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{country.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({country.code.toUpperCase()})
                    </span>
                  </div>
                </div>
                <Check className="w-4 h-4 text-success opacity-0 group-data-[selected]:opacity-100" />
              </ComboboxOption>
            ))
          )}
        </ComboboxOptions>
      </div>
    </Combobox>
  );
};

export default CountrySelect;
