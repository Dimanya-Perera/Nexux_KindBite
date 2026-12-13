const COUNTRY_FLAGS: Record<string, string> = {
  '1': '🇺🇸',
  '44': '🇬🇧',
  '61': '🇦🇺',
  '65': '🇸🇬',
  '81': '🇯🇵',
  '86': '🇨🇳',
  '91': '🇮🇳',
  '94': '🇱🇰',
  '971': '🇦🇪',
  '49': '🇩🇪',
  '33': '🇫🇷',
  '60': '🇲🇾',
  '66': '🇹🇭',
  '82': '🇰🇷',
  '92': '🇵🇰',
  '880': '🇧🇩',
  '977': '🇳🇵',
};

export function normalizeCountryCode(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4);
}

export function getCountryFlag(code: string): string {
  const digits = normalizeCountryCode(code);
  return COUNTRY_FLAGS[digits] ?? '🌐';
}
