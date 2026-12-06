export function formatPrice(amount) {
  const rounded = Math.round(Number(amount) || 0);
  return `${String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} DA`;
}