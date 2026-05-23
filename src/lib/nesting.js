import { getBounds, rectsOverlap, rotateShape } from "./geometry";

const ROTATIONS = [0, 90, 180, 270];

export function buildParts(shapes, quantity, scale, rotation) {
  const copies = [];
  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const safeScale = Math.max(0.05, Number(scale) || 1);
  const safeRotation = Number(rotation) || 0;

  shapes.forEach((shape) => {
    const points = shape.points.map((point) => ({
      x: point.x * safeScale,
      y: point.y * safeScale
    }));
    const scaled = {
      ...shape,
      points,
      width: getBounds(points).width,
      height: getBounds(points).height,
      area: shape.area * safeScale * safeScale,
      perimeter: shape.perimeter * safeScale
    };
    const base = rotateShape(scaled, safeRotation);
    for (let index = 0; index < safeQuantity; index += 1) {
      copies.push({ ...base, instance: `${shape.id}-${index}` });
    }
  });

  return copies;
}

export function optimizeNesting(parts, sheet, spacing) {
  const sheetWidth = Math.max(100, Number(sheet.width) || 1250);
  const sheetHeight = Math.max(100, Number(sheet.height) || 2500);
  const gap = Math.max(0, Number(spacing) || 0);
  const sorted = [...parts].sort((a, b) => b.area - a.area);
  const sheets = [{ id: 1, placements: [] }];

  sorted.forEach((part) => {
    let placed = false;
    for (const metalSheet of sheets) {
      const placement = findPlacement(part, metalSheet.placements, sheetWidth, sheetHeight, gap);
      if (placement) {
        metalSheet.placements.push(placement);
        placed = true;
        break;
      }
    }

    if (!placed) {
      const nextSheet = { id: sheets.length + 1, placements: [] };
      const placement = findPlacement(part, nextSheet.placements, sheetWidth, sheetHeight, gap);
      if (placement) nextSheet.placements.push(placement);
      sheets.push(nextSheet);
    }
  });

  const usedArea = parts.reduce((sum, part) => sum + part.area, 0);
  const materialArea = sheets.length * sheetWidth * sheetHeight;
  const scrapArea = Math.max(0, materialArea - usedArea);

  return {
    sheets,
    usedArea,
    materialArea,
    scrapArea,
    usage: materialArea ? (usedArea / materialArea) * 100 : 0,
    scrap: materialArea ? (scrapArea / materialArea) * 100 : 0,
    sheetWidth,
    sheetHeight
  };
}

function findPlacement(part, placements, sheetWidth, sheetHeight, spacing) {
  const candidates = buildCandidatePoints(placements, spacing);
  let best = null;

  for (const angle of ROTATIONS) {
    const rotated = rotateShape(part, angle);
    if (rotated.width > sheetWidth || rotated.height > sheetHeight) continue;

    for (const point of candidates) {
      const rect = {
        x: point.x,
        y: point.y,
        width: rotated.width,
        height: rotated.height
      };

      if (rect.x + rect.width > sheetWidth || rect.y + rect.height > sheetHeight) continue;
      const collision = placements.some((placement) => rectsOverlap(rect, placement.rect, spacing));
      if (collision) continue;

      const score = rect.y * sheetWidth + rect.x + Math.max(rect.width, rect.height) * 0.01;
      if (!best || score < best.score) {
        best = {
          score,
          part: rotated,
          angle,
          x: rect.x,
          y: rect.y,
          rect
        };
      }
    }
  }

  return best;
}

function buildCandidatePoints(placements, spacing) {
  const points = [{ x: spacing, y: spacing }];
  placements.forEach((placement) => {
    points.push({ x: placement.x + placement.rect.width + spacing, y: placement.y });
    points.push({ x: placement.x, y: placement.y + placement.rect.height + spacing });
    points.push({
      x: placement.x + placement.rect.width + spacing,
      y: placement.y + placement.rect.height + spacing
    });
  });

  return points
    .filter((point) => point.x >= 0 && point.y >= 0)
    .sort((a, b) => a.y - b.y || a.x - b.x);
}
