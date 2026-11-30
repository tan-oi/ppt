import { cn } from "@/lib/utils";

// Each shape is drawn on a 160x90 canvas: [kind, x, y, width, height?]
type ShapeKind = "heading" | "line" | "box" | "image";
type Shape = [ShapeKind, number, number, number, number?];

const repeatAt = (xs: number[], shapesAt: (x: number) => Shape[]) =>
  xs.flatMap(shapesAt);

const SHAPES: Record<string, Shape[]> = {
  title: [
    ["heading", 30, 34, 100, 10],
    ["line", 50, 54, 60],
  ],
  "main-pointer": [
    ["heading", 14, 14, 80],
    ["line", 14, 34, 120],
    ["line", 14, 44, 128],
    ["line", 14, 54, 104],
    ["line", 14, 64, 116],
  ],
  "heading-paragraph": [
    ["heading", 14, 16, 100],
    ["line", 14, 36, 132],
    ["line", 14, 45, 128],
    ["line", 14, 54, 132],
    ["line", 14, 63, 84],
  ],
  "two-column": [
    ["heading", 14, 14, 80],
    ...repeatAt([14, 86], (x) => [
      ["line", x, 34, 60],
      ["line", x, 43, 54],
      ["line", x, 52, 60],
      ["line", x, 61, 46],
    ]),
  ],
  "three-sections": [
    ["heading", 14, 14, 80],
    ...repeatAt([14, 59, 104], (x) => [
      ["heading", x, 34, 30, 5],
      ["line", x, 45, 42],
      ["line", x, 53, 36],
      ["line", x, 61, 40],
    ]),
  ],
  "four-quadrants": repeatAt([14, 82], (x) =>
    [12, 47].flatMap((y): Shape[] => [
      ["box", x, y, 64, 31],
      ["line", x + 7, y + 9, 30],
      ["line", x + 7, y + 18, 44],
    ])
  ),
  "header-three-cards": [
    ["heading", 40, 12, 80],
    ...repeatAt([14, 59, 104], (x) => [
      ["box", x, 30, 42, 48],
      ["line", x + 6, 38, 24],
      ["line", x + 6, 47, 30],
    ]),
  ],
  "stat-showcase": [
    ["heading", 14, 12, 70],
    ...repeatAt([14, 59, 104], (x) => [
      ["heading", x, 32, 28, 14],
      ["line", x, 54, 40],
      ["line", x, 62, 32],
    ]),
  ],
  "centered-callout": [
    ["box", 28, 22, 104, 46],
    ["heading", 44, 36, 72],
    ["line", 52, 52, 56],
  ],
  "image-caption": [
    ["image", 14, 10, 132, 56],
    ["line", 46, 74, 68],
  ],
  "image-text-split": [
    ["image", 0, 0, 76, 90],
    ["heading", 88, 26, 58],
    ["line", 88, 42, 58],
    ["line", 88, 51, 52],
    ["line", 88, 60, 56],
  ],
  "two-media-paragraph": [
    ["image", 14, 12, 64, 42],
    ["image", 82, 12, 64, 42],
    ["line", 14, 64, 132],
    ["line", 14, 73, 96],
  ],
};

function ImageShape({
  x,
  y,
  width,
  height,
}: Record<"x" | "y" | "width" | "height", number>) {
  const at = (fx: number, fy: number) => `${x + width * fx} ${y + height * fy}`;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={x === 0 ? 0 : 3}
        className="fill-neutral-800"
      />
      <circle
        cx={x + width * 0.32}
        cy={y + height * 0.38}
        r={Math.min(width, height) * 0.09}
        className="fill-neutral-600"
      />
      <path
        d={`M${at(0.2, 0.78)} L${at(0.45, 0.5)} L${at(0.6, 0.64)} L${at(0.72, 0.54)} L${at(0.85, 0.78)} Z`}
        className="fill-neutral-600"
      />
    </g>
  );
}

export function LayoutThumb({
  layout,
  className,
}: {
  layout: string;
  className?: string;
}) {
  const shapes = SHAPES[layout] ?? SHAPES["main-pointer"];

  return (
    <span
      className={cn(
        "block aspect-video overflow-hidden rounded-md border border-neutral-800 bg-neutral-950",
        className
      )}
    >
      <svg viewBox="0 0 160 90" className="size-full" aria-hidden>
        {shapes.map(([kind, x, y, width, height], i) => {
          if (kind === "image")
            return (
              <ImageShape
                key={i}
                x={x}
                y={y}
                width={width}
                height={height ?? 0}
              />
            );
          if (kind === "box")
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={width}
                height={height}
                rx={3}
                strokeWidth={1}
                className="fill-neutral-900 stroke-neutral-700"
              />
            );
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={width}
              height={height ?? (kind === "heading" ? 7 : 4)}
              rx={2}
              className={
                kind === "heading" ? "fill-neutral-400" : "fill-neutral-700"
              }
            />
          );
        })}
      </svg>
    </span>
  );
}
