import React from 'react';

export type FootprintTrailState = 'done' | 'active' | 'locked';
export type FootprintTrailVariant = 'entry' | 'step' | 'exit';

export interface FootprintTrailProps {
  fromOffset: number;
  toOffset: number;
  state: FootprintTrailState;
  variant: FootprintTrailVariant;
  /** Alternating left/right starting foot so strides feel natural down the path. */
  startSide?: 1 | -1;
}

const VIEW_WIDTH = 240;
const CENTER_X = VIEW_WIDTH / 2;
const STRIDE_LATERAL = 6.5;

const VARIANT_CONFIG: Record<
  FootprintTrailVariant,
  { height: number; tValues: readonly number[]; opacities: readonly number[] }
> = {
  entry: {
    height: 42,
    tValues: [0.28, 0.74],
    opacities: [0.55, 0.92],
  },
  step: {
    height: 68,
    tValues: [0.17, 0.39, 0.61, 0.83],
    opacities: [0.85, 0.98, 0.98, 0.85],
  },
  exit: {
    height: 36,
    tValues: [0.28, 0.74],
    opacities: [0.78, 0.36],
  },
};

interface ComputedStep {
  x: number;
  y: number;
  angle: number;
  side: 1 | -1;
  opacity: number;
}

function computeFootprintSteps(
  fromOffset: number,
  toOffset: number,
  variant: FootprintTrailVariant,
  startSide: 1 | -1,
): ComputedStep[] {
  const { height, tValues, opacities } = VARIANT_CONFIG[variant];

  const p0x = CENTER_X + fromOffset;
  const p0y = 0;
  const p1x = p0x;
  const p1y = height * 0.48;
  const p2x = CENTER_X + toOffset;
  const p2y = height * 0.52;
  const p3x = p2x;
  const p3y = height;

  return tValues.map((t, index) => {
    const mt = 1 - t;

    const bx =
      mt * mt * mt * p0x +
      3 * mt * mt * t * p1x +
      3 * mt * t * t * p2x +
      t * t * t * p3x;
    const by =
      mt * mt * mt * p0y +
      3 * mt * mt * t * p1y +
      3 * mt * t * t * p2y +
      t * t * t * p3y;

    const dx =
      3 * mt * mt * (p1x - p0x) +
      6 * mt * t * (p2x - p1x) +
      3 * t * t * (p3x - p2x);
    const dy =
      3 * mt * mt * (p1y - p0y) +
      6 * mt * t * (p2y - p1y) +
      3 * t * t * (p3y - p2y);

    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;

    const side: 1 | -1 = index % 2 === 0 ? startSide : (startSide === 1 ? -1 : 1);
    const x = bx + side * -ty * STRIDE_LATERAL;
    const y = by + side * tx * STRIDE_LATERAL;
    const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const angle = baseAngle + side * 6;

    return {
      x,
      y,
      angle,
      side,
      opacity: opacities[index] ?? 0.85,
    };
  });
}

/**
 * Decorative raccoon pawprint stepping trail connecting lesson nodes along a unit path.
 */
export const FootprintTrail: React.FC<FootprintTrailProps> = ({
  fromOffset,
  toOffset,
  state,
  variant,
  startSide = 1,
}) => {
  const { height } = VARIANT_CONFIG[variant];
  const steps = computeFootprintSteps(fromOffset, toOffset, variant, startSide);

  return (
    <div
      className={`footprint-trail variant-${variant} state-${state}`}
      aria-hidden="true"
      data-testid="footprint-trail"
      data-trail-variant={variant}
      data-trail-state={state}
    >
      <svg
        width={VIEW_WIDTH}
        height={height}
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="footprint-trail-svg"
      >
        {steps.map((step, idx) => (
          <g
            key={idx}
            className="paw-step"
            style={{ opacity: step.opacity }}
            transform={`translate(${step.x.toFixed(1)}, ${step.y.toFixed(1)}) rotate(${step.angle.toFixed(1)}) scale(${(step.side * 1.12).toFixed(2)}, 1.12)`}
          >
            {/* Rounded palm pad */}
            <path
              d="M -3.5 2.1 C -3.9 0.2 -2.0 -0.8 0 -0.8 C 2.0 -0.8 3.9 0.2 3.5 2.1 C 3.2 3.7 1.6 4.4 0 4.1 C -1.6 4.4 -3.2 3.7 -3.5 2.1 Z"
              fill="currentColor"
            />
            {/* 4 raccoon toe pads */}
            <ellipse
              cx="-4.2"
              cy="-1.3"
              rx="1.25"
              ry="1.8"
              transform="rotate(-22 -4.2 -1.3)"
              fill="currentColor"
            />
            <ellipse
              cx="-1.5"
              cy="-3.3"
              rx="1.3"
              ry="1.95"
              transform="rotate(-7 -1.5 -3.3)"
              fill="currentColor"
            />
            <ellipse
              cx="1.5"
              cy="-3.4"
              rx="1.3"
              ry="1.95"
              transform="rotate(7 1.5 -3.4)"
              fill="currentColor"
            />
            <ellipse
              cx="4.1"
              cy="-1.6"
              rx="1.2"
              ry="1.75"
              transform="rotate(24 4.1 -1.6)"
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};
