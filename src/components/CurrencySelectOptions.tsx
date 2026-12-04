import React, { useMemo } from 'react';
import { getAllWorldCurrencies, getPopularCurrencies } from '../utils/currencies';

export const CurrencySelectOptions: React.FC = () => {
  const { popular, all } = useMemo(
    () => ({
      popular: getPopularCurrencies(),
      all: getAllWorldCurrencies(),
    }),
    []
  );

  return (
    <>
      <optgroup label="Popular Currencies">
        {popular.map((c) => (
          <option key={`pop-${c.code}`} value={c.code}>
            {c.code} ({c.symbol}) — {c.name}
          </option>
        ))}
      </optgroup>
      <optgroup label={`All World Currencies (${all.length})`}>
        {all.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} ({c.symbol}) — {c.name}
          </option>
        ))}
      </optgroup>
    </>
  );
};
