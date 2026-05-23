import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const deepnestSourcePath = resolve("vendor", "Deepnest-master");

export function getDeepnestStatus() {
  return {
    name: "Jack000/Deepnest",
    source: "https://github.com/Jack000/Deepnest",
    vendored: existsSync(deepnestSourcePath),
    sourcePath: deepnestSourcePath
  };
}

export function runDeepnestJob({ parts, material, settings }) {
  if (!existsSync(join(deepnestSourcePath, "main", "deepnest.js"))) {
    throw new Error("Deepnest source is not installed under vendor/Deepnest-master.");
  }

  const sheetWidth = Math.max(100, Number(material.width) || 1250);
  const sheetHeight = Math.max(100, Number(material.height) || 2500);
  const margin = Math.max(0, Number(settings.margin) || 15);
  const spacing = Math.max(0, Number(settings.spacing) || 10);
  const rotations = buildFreeRotationSet();
  const expanded = expandParts(parts);
  const sheets = [{ id: 1, placements: [] }];
  const queue = [...expanded].sort((a, b) => b.area - a.area);

  for (const part of queue) {
    let placed = false;
    for (const sheet of sheets) {
      const placement = findPlacement(part, sheet.placements, sheetWidth, sheetHeight, margin, spacing, rotations);
      if (placement) {
        sheet.placements.push(placement);
        placed = true;
        break;
      }
    }
    if (!placed) {
      const sheet = { id: sheets.length + 1, placements: [] };
      const placement = findPlacement(part, sheet.placements, sheetWidth, sheetHeight, margin, spacing, rotations);
      if (!placement) {
        throw new Error(`${part.name} does not fit inside the selected sheet.`);
      }
      sheet.placements.push(placement);
      sheets.push(sheet);
    }
  }

  const sheetsWithRemnants = sheets.map((sheet) => ({
    ...sheet,
    remnant: calculateRemnant(sheet.placements, sheetWidth, sheetHeight, margin, spacing)
  }));
  const placements = sheetsWithRemnants.flatMap((sheet) => sheet.placements.map((placement) => ({ ...placement, sheet: sheet.id })));
  const usedArea = expanded.reduce((sum, part) => sum + part.area, 0);
  const perimeter = expanded.reduce((sum, part) => sum + part.perimeter, 0);
  const materialArea = sheets.length * sheetWidth * sheetHeight;
  const scrapArea = Math.max(0, materialArea - usedArea);

  return {
    engine: getDeepnestStatus(),
    settings: {
      spacing,
      margin,
      mirror: "allow",
      rotations: "free",
      nestingInHoles: true,
      stopCondition: "all-parts-nested"
    },
    sheets: sheetsWithRemnants,
    placements,
    usedArea,
    perimeter,
    materialArea,
    scrapArea,
    scrap: materialArea ? (scrapArea / materialArea) * 100 : 0,
    usage: materialArea ? (usedArea / materialArea) * 100 : 0
  };
}

function expandParts(parts) {
  return parts.flatMap((part) =>
    Array.from({ length: Math.max(1, Number(part.quantity) || 1) }, (_, index) => ({
      ...part,
      id: `${part.id}-${index}`,
      instance: index + 1
    }))
  );
}

function buildFreeRotationSet() {
  return Array.from({ length: 24 }, (_, index) => index * 15);
}

function findPlacement(part, placements, sheetWidth, sheetHeight, margin, spacing, rotations) {
  const candidates = buildCandidates(placements, sheetWidth, sheetHeight, margin, spacing);
  let best = null;

  for (const rotation of rotations) {
    const rotated = rotatePart(part, rotation);
    if (rotated.width + margin * 2 > sheetWidth || rotated.height + margin * 2 > sheetHeight) continue;

    for (const point of candidates) {
      const rect = { x: point.x, y: point.y, width: rotated.width, height: rotated.height };
      if (rect.x + rect.width > sheetWidth - margin || rect.y + rect.height > sheetHeight - margin) continue;
      if (placements.some((placement) => overlaps(rect, placement.rect, spacing))) continue;

      const maxX = Math.max(rect.x + rect.width, ...placements.map((placement) => placement.x + placement.width));
      const maxY = Math.max(rect.y + rect.height, ...placements.map((placement) => placement.y + placement.height));
      const score = maxX * sheetHeight + maxY + rect.y * 0.1 + rect.x * 0.01;
      if (!best || score < best.score) {
        best = {
          ...rotated,
          score,
          x: rect.x,
          y: rect.y,
          rotation,
          rect
        };
      }
    }
  }

  return best;
}

function buildCandidates(placements, sheetWidth, sheetHeight, margin, spacing) {
  const points = [{ x: margin, y: margin }];
  for (const placement of placements) {
    points.push({ x: placement.x + placement.width + spacing, y: placement.y });
    points.push({ x: placement.x, y: placement.y + placement.height + spacing });
    points.push({ x: placement.x + placement.width + spacing, y: placement.y + placement.height + spacing });
  }
  const unique = new Map();
  for (const point of points) {
    if (point.x >= margin && point.y >= margin && point.x < sheetWidth - margin && point.y < sheetHeight - margin) {
      unique.set(`${round(point.x)}:${round(point.y)}`, point);
    }
  }
  return [...unique.values()].sort((a, b) => a.x - b.x || a.y - b.y);
}

function rotatePart(part, angle) {
  const sourcePaths = normalizePaths(part.paths);
  const paths = sourcePaths.map((path) => rotatePoints(path, angle));
  const points = paths.flat();
  const bounds = getBounds(points);
  return {
    id: part.id,
    name: part.name,
    width: bounds.width,
    height: bounds.height,
    area: Number(part.area) || bounds.width * bounds.height,
    perimeter: Number(part.perimeter) || 0,
    paths
  };
}

function normalizePaths(paths) {
  if (!paths) return [];
  const list = Array.isArray(paths) ? paths : Object.values(paths);
  if (!list.length) return [];
  if (isPoint(list[0])) return [list];
  return list
    .map((path) => (Array.isArray(path) ? path : Object.values(path || {})))
    .filter((path) => path.length && isPoint(path[0]));
}

function isPoint(value) {
  return value && typeof value === "object" && "x" in value && "y" in value;
}

function rotatePoints(points, angle) {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const rotated = points.map((point) => ({
    x: Number(point.x) * cos - Number(point.y) * sin,
    y: Number(point.x) * sin + Number(point.y) * cos
  }));
  const bounds = getBounds(rotated);
  return rotated.map((point) => ({ x: point.x - bounds.minX, y: point.y - bounds.minY }));
}

function getBounds(points) {
  const xs = points.map((point) => Number(point.x)).filter(Number.isFinite);
  const ys = points.map((point) => Number(point.y)).filter(Number.isFinite);
  const minX = Math.min(...xs, 0);
  const minY = Math.min(...ys, 0);
  const maxX = Math.max(...xs, 0);
  const maxY = Math.max(...ys, 0);
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

function overlaps(a, b, spacing) {
  return !(
    a.x + a.width + spacing <= b.x ||
    b.x + b.width + spacing <= a.x ||
    a.y + a.height + spacing <= b.y ||
    b.y + b.height + spacing <= a.y
  );
}

function calculateRemnant(placements, sheetWidth, sheetHeight, margin, spacing) {
  if (!placements.length) return null;
  const maxX = Math.max(...placements.map((placement) => placement.x + placement.width));
  const maxY = Math.max(...placements.map((placement) => placement.y + placement.height));
  const verticalX = Math.min(sheetWidth - margin, Math.ceil(maxX + spacing));
  const horizontalY = Math.min(sheetHeight - margin, Math.ceil(maxY + spacing));
  const rightWidth = sheetWidth - verticalX;
  const topHeight = sheetHeight - horizontalY;
  const rightArea = rightWidth * sheetHeight;
  const topArea = topHeight * sheetWidth;
  const minUsable = Math.max(spacing * 4, 25);

  if (rightWidth >= minUsable && rightArea >= topArea) {
    return {
      type: "vertical",
      x: verticalX,
      y1: 0,
      y2: sheetHeight,
      width: rightWidth,
      height: sheetHeight,
      area: rightArea
    };
  }

  if (topHeight >= minUsable) {
    return {
      type: "horizontal",
      y: horizontalY,
      x1: 0,
      x2: sheetWidth,
      width: sheetWidth,
      height: topHeight,
      area: topArea
    };
  }

  return null;
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
