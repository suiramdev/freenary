import {
  countryMatches,
  isFullySupportedCountry,
} from "@freenary/app-model/countries";
import type { Country } from "@freenary/app-model/countries";

export interface CountrySection {
  data: Country[];
  key: "all" | "selected";
}

export const countrySectionsOf = (
  countries: readonly Country[],
  selected: readonly string[],
  query: string
): CountrySection[] => {
  const isSelected = ({ code }: Country) => selected.includes(code);
  const sections: CountrySection[] = [
    { data: countries.filter(isSelected), key: "selected" },
    {
      data: countries.filter(
        (country) =>
          !isSelected(country) &&
          countryMatches(country.code, country.name, query)
      ),
      key: "all",
    },
  ];

  return sections.filter((section) => section.data.length > 0);
};

export const isLimited = ({ code }: Country): boolean =>
  !isFullySupportedCountry(code);
