export function getDisplayPrice(basePrice: number, region: string, exchangeRate: number) {
  const isIndia = region === 'IN';
  const symbol = isIndia ? '\u20B9' : '$';
  const amount = isIndia ? basePrice : Math.ceil(basePrice / exchangeRate);

  return {
    symbol,
    amount,
    formatted: `${symbol}${amount}`
  };
}