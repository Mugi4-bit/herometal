import React from "react";
import { number } from "../lib/format";

export default function NestingPreview({ result, material, parts }) {
  const sheetWidth = Number(material?.width) || 1250;
  const sheetHeight = Number(material?.height) || 2500;
  const sheets = result?.sheets?.length ? result.sheets : [{ id: 1, placements: [] }];
  const partCount = result?.placements?.length || parts.reduce((sum, part) => sum + Number(part.quantity || 1), 0);

  return (
    <div className="nesting-preview">
      <div className="preview-header">
        <span>
          SHEETS {sheets.length} / {number(sheetWidth, 0)} x {number(sheetHeight, 0)} mm
        </span>
        <span>{partCount} PARTS</span>
      </div>
      <div className="sheet-stack">
        {sheets.map((sheet) => (
          <SheetPreview key={sheet.id} sheet={sheet} sheetWidth={sheetWidth} sheetHeight={sheetHeight} />
        ))}
      </div>
    </div>
  );
}

function SheetPreview({ sheet, sheetWidth, sheetHeight }) {
  const placements = sheet.placements || [];
  const viewBox = `0 0 ${sheetWidth} ${sheetHeight}`;
  const labelSize = clamp(Math.min(sheetWidth, sheetHeight) * 0.035, 4, 16);
  const dimensionSize = clamp(Math.min(sheetWidth, sheetHeight) * 0.045, 5, 18);

  return (
    <div className="cad-frame">
      <svg viewBox={viewBox} role="img" aria-label={`CAD nesting preview sheet ${sheet.id}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id={`fineGrid-${sheet.id}`} width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#242424" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={sheetWidth} height={sheetHeight} fill={`url(#fineGrid-${sheet.id})`} />
        <rect x="0" y="0" width={sheetWidth} height={sheetHeight} fill="none" stroke="#ffffff" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <text x="10" y={dimensionSize + 8} fill="#8fa886" fontSize={dimensionSize} fontFamily="Consolas, monospace">
          SHEET {String(sheet.id).padStart(2, "0")}
        </text>
        {sheet.remnant && <RemnantLine remnant={sheet.remnant} labelSize={labelSize} />}
        {placements.map((placement, index) => (
          <g key={`${placement.id}-${index}`} transform={`translate(${placement.x} ${placement.y})`}>
            {placement.paths?.length ? (
              placement.paths.map((path, pathIndex) => (
                <path
                  key={pathIndex}
                  d={toPath(path)}
                  fill="rgba(143,168,134,0.22)"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
              ))
            ) : (
              <rect
                x="0"
                y="0"
                width={placement.width}
                height={placement.height}
                fill="rgba(143,168,134,0.22)"
                stroke="#ffffff"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <text x="2" y={labelSize + 2} fill="#8fa886" fontSize={labelSize} fontFamily="Consolas, monospace">
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
      {!placements.length && <div className="empty-preview">NO NESTING JOB RESULT</div>}
    </div>
  );
}

function RemnantLine({ remnant, labelSize }) {
  if (remnant.type === "vertical") {
    return (
      <g>
        <line x1={remnant.x} y1={remnant.y1} x2={remnant.x} y2={remnant.y2} stroke="#ff2a2a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <text x={remnant.x + 6} y={labelSize + 10} fill="#ff2a2a" fontSize={labelSize} fontFamily="Consolas, monospace">
          REUSABLE {number(remnant.width, 0)} x {number(remnant.height, 0)}
        </text>
      </g>
    );
  }
  return (
    <g>
      <line x1={remnant.x1} y1={remnant.y} x2={remnant.x2} y2={remnant.y} stroke="#ff2a2a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <text x="8" y={remnant.y + labelSize + 8} fill="#ff2a2a" fontSize={labelSize} fontFamily="Consolas, monospace">
        REUSABLE {number(remnant.width, 0)} x {number(remnant.height, 0)}
      </text>
    </g>
  );
}

function toPath(points = []) {
  if (!points.length) return "";
  const [first, ...rest] = points;
  return `M ${first.x} ${first.y} ${rest.map((point) => `L ${point.x} ${point.y}`).join(" ")} Z`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
