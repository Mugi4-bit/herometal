export function calculateEstimate(nesting, selectedPrice, quantity) {
  const squareMeters = nesting.materialArea / 1_000_000;
  const usedSquareMeters = nesting.usedArea / 1_000_000;
  const scrapSquareMeters = nesting.scrapArea / 1_000_000;
  const price = selectedPrice?.price || 0;
  const materialCost = squareMeters * price;
  const cuttingComplexity = Math.max(1, Number(quantity) || 1) * 850;
  const setupCost = nesting.sheets.length > 0 ? 25000 : 0;
  const total = Math.round(materialCost + cuttingComplexity + setupCost);

  return {
    squareMeters,
    usedSquareMeters,
    scrapSquareMeters,
    materialCost,
    cuttingComplexity,
    setupCost,
    total
  };
}
