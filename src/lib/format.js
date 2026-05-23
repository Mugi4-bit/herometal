export const money = (value) =>
  `${new Intl.NumberFormat("mn-MN", {
    maximumFractionDigits: 0
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0)}₮`;

export const number = (value, digits = 2) =>
  new Intl.NumberFormat("mn-MN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0);

export const compactNumber = (value) =>
  new Intl.NumberFormat("mn-MN", {
    maximumFractionDigits: 1
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
