const DEG = Math.PI / 180;

export function normalizeShape(points, name = "Деталь") {
  const clean = points
    .map((point) => ({ x: Number(point.x), y: Number(point.y) }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));

  if (clean.length < 2) return null;

  const bounds = getBounds(clean);
  const normalized = clean.map((point) => ({
    x: point.x - bounds.minX,
    y: point.y - bounds.minY
  }));
  const normalizedBounds = getBounds(normalized);

  return {
    id: crypto.randomUUID(),
    name,
    offsetX: bounds.minX,
    offsetY: bounds.minY,
    points: normalized,
    width: normalizedBounds.width,
    height: normalizedBounds.height,
    area: Math.abs(polygonArea(normalized)),
    perimeter: polylineLength(normalized, true)
  };
}

export function getBounds(points) {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY)
  };
}

export function polygonArea(points) {
  if (points.length < 3) return 0;
  return (
    points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length];
      return sum + point.x * next.y - next.x * point.y;
    }, 0) / 2
  );
}

export function polylineLength(points, closed = false) {
  if (points.length < 2) return 0;
  const end = closed ? points.length : points.length - 1;
  let total = 0;
  for (let i = 0; i < end; i += 1) {
    const current = points[i];
    const next = points[(i + 1) % points.length];
    total += Math.hypot(next.x - current.x, next.y - current.y);
  }
  return total;
}

export function rotatePoints(points, angle) {
  const radians = angle * DEG;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const rotated = points.map((point) => ({
    x: point.x * cos - point.y * sin,
    y: point.x * sin + point.y * cos
  }));
  const bounds = getBounds(rotated);
  return rotated.map((point) => ({
    x: point.x - bounds.minX,
    y: point.y - bounds.minY
  }));
}

export function scaleShape(shape, scale) {
  const points = shape.points.map((point) => ({
    x: point.x * scale,
    y: point.y * scale
  }));
  const bounds = getBounds(points);
  return {
    ...shape,
    points,
    width: bounds.width,
    height: bounds.height,
    area: Math.abs(polygonArea(points)),
    perimeter: polylineLength(points, true)
  };
}

export function rotateShape(shape, angle) {
  const points = rotatePoints(shape.points, angle);
  const bounds = getBounds(points);
  return {
    ...shape,
    points,
    width: bounds.width,
    height: bounds.height,
    area: Math.abs(polygonArea(points)),
    perimeter: polylineLength(points, true)
  };
}

export function shapeToPath(points) {
  if (!points.length) return "";
  return `M ${points[0].x} ${points[0].y} ${points
    .slice(1)
    .map((point) => `L ${point.x} ${point.y}`)
    .join(" ")} Z`;
}

export function rectsOverlap(a, b, spacing = 0) {
  return !(
    a.x + a.width + spacing <= b.x ||
    b.x + b.width + spacing <= a.x ||
    a.y + a.height + spacing <= b.y ||
    b.y + b.height + spacing <= a.y
  );
}

export function parseSvgGeometry(text, fileName = "SVG файл") {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "image/svg+xml");
  const shapes = [];

  doc.querySelectorAll("rect").forEach((node, index) => {
    const x = readNumber(node, "x");
    const y = readNumber(node, "y");
    const width = readNumber(node, "width");
    const height = readNumber(node, "height");
    if (width > 0 && height > 0) {
      shapes.push(
        normalizeShape(
          [
            { x, y },
            { x: x + width, y },
            { x: x + width, y: y + height },
            { x, y: y + height }
          ],
          `${fileName} rect ${index + 1}`
        )
      );
    }
  });

  doc.querySelectorAll("circle, ellipse").forEach((node, index) => {
    const cx = readNumber(node, "cx");
    const cy = readNumber(node, "cy");
    const rx = node.tagName === "circle" ? readNumber(node, "r") : readNumber(node, "rx");
    const ry = node.tagName === "circle" ? readNumber(node, "r") : readNumber(node, "ry");
    if (rx > 0 && ry > 0) {
      shapes.push(normalizeShape(ellipsePoints(cx, cy, rx, ry), `${fileName} curve ${index + 1}`));
    }
  });

  doc.querySelectorAll("polygon, polyline").forEach((node, index) => {
    const points = (node.getAttribute("points") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .reduce((all, value, valueIndex, array) => {
        if (valueIndex % 2 === 0 && Number.isFinite(value) && Number.isFinite(array[valueIndex + 1])) {
          all.push({ x: value, y: array[valueIndex + 1] });
        }
        return all;
      }, []);
    shapes.push(normalizeShape(points, `${fileName} polygon ${index + 1}`));
  });

  doc.querySelectorAll("line").forEach((node, index) => {
    const x1 = readNumber(node, "x1");
    const y1 = readNumber(node, "y1");
    const x2 = readNumber(node, "x2");
    const y2 = readNumber(node, "y2");
    const thickness = 1;
    shapes.push(
      normalizeShape(
        [
          { x: x1, y: y1 - thickness },
          { x: x2, y: y2 - thickness },
          { x: x2, y: y2 + thickness },
          { x: x1, y: y1 + thickness }
        ],
        `${fileName} line ${index + 1}`
      )
    );
  });

  doc.querySelectorAll("path").forEach((node, index) => {
    const points = parsePathPoints(node.getAttribute("d") || "");
    shapes.push(normalizeShape(points, `${fileName} path ${index + 1}`));
  });

  return shapes.filter(Boolean);
}

export function parseDxfGeometry(text, fileName = "DXF файл") {
  const raw = text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim());
  const pairs = [];
  for (let index = 0; index < raw.length - 1; index += 2) {
    pairs.push({ code: raw[index], value: raw[index + 1] });
  }
  const shapes = [];

  for (let index = 0; index < pairs.length; index += 1) {
    const pair = pairs[index];
    if (pair.code !== "0") continue;
    const value = pair.value.toUpperCase();

    if (value === "LINE") {
      const entity = readDxfEntity(pairs, index + 1);
      const x1 = readDxfNumber(entity, "10");
      const y1 = readDxfNumber(entity, "20");
      const x2 = readDxfNumber(entity, "11");
      const y2 = readDxfNumber(entity, "21");
      shapes.push(normalizeShape(thickLine(x1, y1, x2, y2, 1), `${fileName} line ${shapes.length + 1}`));
    }

    if (value === "CIRCLE") {
      const entity = readDxfEntity(pairs, index + 1);
      const cx = readDxfNumber(entity, "10");
      const cy = readDxfNumber(entity, "20");
      const radius = readDxfNumber(entity, "40");
      shapes.push(normalizeShape(ellipsePoints(cx, cy, radius, radius), `${fileName} circle ${shapes.length + 1}`));
    }

    if (value === "ARC") {
      const entity = readDxfEntity(pairs, index + 1);
      const cx = readDxfNumber(entity, "10");
      const cy = readDxfNumber(entity, "20");
      const radius = readDxfNumber(entity, "40");
      const start = readDxfNumber(entity, "50");
      const end = readDxfNumber(entity, "51");
      shapes.push(normalizeShape(arcPoints(cx, cy, radius, start, end), `${fileName} arc ${shapes.length + 1}`));
    }

    if (value === "ELLIPSE") {
      const entity = readDxfEntity(pairs, index + 1);
      const cx = readDxfNumber(entity, "10");
      const cy = readDxfNumber(entity, "20");
      const majorX = readDxfNumber(entity, "11");
      const majorY = readDxfNumber(entity, "21");
      const ratio = Math.max(0.001, readDxfNumber(entity, "40") || 1);
      const rx = Math.hypot(majorX, majorY);
      const ry = rx * ratio;
      shapes.push(normalizeShape(ellipsePoints(cx, cy, rx, ry), `${fileName} ellipse ${shapes.length + 1}`));
    }

    if (value === "LWPOLYLINE") {
      const entity = readDxfEntity(pairs, index + 1);
      const points = pointsFromRepeatedCodes(entity, "10", "20");
      shapes.push(normalizeShape(points, `${fileName} polyline ${shapes.length + 1}`));
    }

    if (value === "POLYLINE") {
      const { points, endIndex } = readVertexPolyline(pairs, index + 1);
      shapes.push(normalizeShape(points, `${fileName} polyline ${shapes.length + 1}`));
      index = endIndex;
    }

    if (value === "SPLINE") {
      const entity = readDxfEntity(pairs, index + 1);
      const fitPoints = pointsFromRepeatedCodes(entity, "11", "21");
      const controlPoints = pointsFromRepeatedCodes(entity, "10", "20");
      const points = fitPoints.length >= 2 ? fitPoints : controlPoints;
      shapes.push(normalizeShape(points, `${fileName} spline ${shapes.length + 1}`));
    }
  }

  return shapes.filter(Boolean);
}

function readNumber(node, attribute) {
  const value = Number.parseFloat(node.getAttribute(attribute) || "0");
  return Number.isFinite(value) ? value : 0;
}

function ellipsePoints(cx, cy, rx, ry, segments = 48) {
  return Array.from({ length: segments }, (_, index) => {
    const angle = (Math.PI * 2 * index) / segments;
    return { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry };
  });
}

function thickLine(x1, y1, x2, y2, thickness) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const px = (-dy / length) * thickness;
  const py = (dx / length) * thickness;
  return [
    { x: x1 + px, y: y1 + py },
    { x: x2 + px, y: y2 + py },
    { x: x2 - px, y: y2 - py },
    { x: x1 - px, y: y1 - py }
  ];
}

function readDxfEntity(pairs, start) {
  const entity = [];
  for (let cursor = start; cursor < pairs.length; cursor += 1) {
    if (pairs[cursor].code === "0") break;
    entity.push(pairs[cursor]);
  }
  return entity;
}

function readDxfNumber(entity, code) {
  const pair = entity.find((item) => item.code === code);
  const value = Number(pair?.value);
  return Number.isFinite(value) ? value : 0;
}

function pointsFromRepeatedCodes(entity, xCode, yCode) {
  const points = [];
  let current = {};
  for (const pair of entity) {
    if (pair.code === xCode) current = { x: Number(pair.value) };
    if (pair.code === yCode && "x" in current) {
      const point = { x: current.x, y: Number(pair.value) };
      if (Number.isFinite(point.x) && Number.isFinite(point.y)) points.push(point);
      current = {};
    }
  }
  return cleanConsecutivePoints(points);
}

function readVertexPolyline(pairs, start) {
  const points = [];
  let cursor = start;
  while (cursor < pairs.length) {
    const pair = pairs[cursor];
    const value = pair.value.toUpperCase();
    if (pair.code === "0" && value === "SEQEND") break;
    if (pair.code === "0" && value === "VERTEX") {
      const vertex = readDxfEntity(pairs, cursor + 1);
      const x = readDxfNumber(vertex, "10");
      const y = readDxfNumber(vertex, "20");
      if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y });
    }
    cursor += 1;
  }
  return { points: cleanConsecutivePoints(points), endIndex: cursor };
}

function arcPoints(cx, cy, radius, startDegrees, endDegrees, segments = 32) {
  const start = startDegrees * DEG;
  let end = endDegrees * DEG;
  if (end < start) end += Math.PI * 2;
  const step = (end - start) / Math.max(1, segments);
  return Array.from({ length: segments + 1 }, (_, index) => {
    const angle = start + step * index;
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
  });
}

function cleanConsecutivePoints(points) {
  const clean = [];
  for (const point of points) {
    const previous = clean[clean.length - 1];
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 0.000001) {
      clean.push(point);
    }
  }
  return clean;
}

function parsePathPoints(path) {
  const tokens = path.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const points = [];
  let cursor = 0;
  let command = "M";
  let current = { x: 0, y: 0 };

  while (cursor < tokens.length) {
    if (Number.isNaN(Number(tokens[cursor]))) {
      command = tokens[cursor];
      cursor += 1;
    }

    const relative = command === command.toLowerCase();
    const upper = command.toUpperCase();
    const nextNumber = () => Number(tokens[cursor++]);

    if (upper === "M" || upper === "L") {
      const x = nextNumber();
      const y = nextNumber();
      current = {
        x: relative ? current.x + x : x,
        y: relative ? current.y + y : y
      };
      points.push({ ...current });
      if (upper === "M") command = relative ? "l" : "L";
    } else if (upper === "H") {
      const x = nextNumber();
      current = { ...current, x: relative ? current.x + x : x };
      points.push({ ...current });
    } else if (upper === "V") {
      const y = nextNumber();
      current = { ...current, y: relative ? current.y + y : y };
      points.push({ ...current });
    } else if (upper === "C" || upper === "S" || upper === "Q") {
      const count = upper === "Q" ? 4 : 6;
      const values = Array.from({ length: count }, nextNumber);
      const x = values[count - 2];
      const y = values[count - 1];
      current = {
        x: relative ? current.x + x : x,
        y: relative ? current.y + y : y
      };
      points.push({ ...current });
    } else if (upper === "Z") {
      cursor += 1;
    } else {
      cursor += 1;
    }
  }

  return points;
}
