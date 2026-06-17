const DEFAULT_ACCENT_COLOR = "#11d38b";

const hexColorExpression = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function getAccentColor(): string {
  const configuredColor = import.meta.env.VITE_ACCENT_COLOR?.trim();

  if (!configuredColor || !hexColorExpression.test(configuredColor)) {
    return DEFAULT_ACCENT_COLOR;
  }

  return configuredColor;
}

export function getReadableTextColor(backgroundColor: string): string {
  const normalizedColor = expandShortHex(backgroundColor);
  const red = Number.parseInt(normalizedColor.slice(1, 3), 16);
  const green = Number.parseInt(normalizedColor.slice(3, 5), 16);
  const blue = Number.parseInt(normalizedColor.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

  return luminance > 0.58 ? "#053527" : "#FFFFFF";
}

function expandShortHex(hexColor: string): string {
  if (hexColor.length !== 4) {
    return hexColor;
  }

  const red = hexColor[1];
  const green = hexColor[2];
  const blue = hexColor[3];

  return `#${red}${red}${green}${green}${blue}${blue}`;
}
