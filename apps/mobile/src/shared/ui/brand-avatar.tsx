import {
  brandAvatarFrame,
  createBrandAvatarEngine,
} from "@freenary/ui/lib/brand-avatar/engine";
import type { BrandAvatarEngine } from "@freenary/ui/lib/brand-avatar/engine";
import {
  COIN_COLOR,
  COIN_MARK_COLOR,
  EYE_INK,
  EYE_STROKE_WIDTH,
  EYE_STYLES,
  MARK_COLOR,
  SHINE_COLOR,
  SPARK_COLOR,
  VIEW_BOX_SIZE,
} from "@freenary/ui/lib/brand-avatar/frame";
import type { CoinDraw } from "@freenary/ui/lib/brand-avatar/frame";
import { seedOf } from "@freenary/ui/lib/brand-avatar/math";
import type { BrandAvatarState } from "@freenary/ui/lib/brand-avatar/states";
import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";
import Svg, { ClipPath, Defs, G, Mask, Path, Rect } from "react-native-svg";

export type { BrandAvatarState } from "@freenary/ui/lib/brand-avatar/states";

const MASK_MARGIN = 40;
const MASK_SIZE = VIEW_BOX_SIZE + MASK_MARGIN * 2;
const FRAME_MS = 33;
const SECOND_MS = 1000;
const START = 0;

const useFrame = (state: BrandAvatarState, seed: number, isStill: boolean) => {
  const [moving, setMoving] = useState(() => brandAvatarFrame(state, 0, seed));
  const engine = useRef<BrandAvatarEngine | null>(null);
  const seconds = useRef(START);
  const latest = useRef(state);

  useEffect(() => {
    latest.current = state;
    engine.current?.setState(state, seconds.current);
  }, [state]);

  useEffect(() => {
    if (isStill) {
      return;
    }

    const running = createBrandAvatarEngine(
      latest.current,
      seconds.current,
      seed
    );

    engine.current = running;

    const timer = setInterval(() => {
      seconds.current += FRAME_MS / SECOND_MS;
      setMoving(running.sample(seconds.current));
    }, FRAME_MS);

    return () => {
      clearInterval(timer);
      engine.current = null;
    };
  }, [isStill, seed]);

  return isStill ? brandAvatarFrame(state, 0, seed, true) : moving;
};

const Coin = ({ coin }: { coin: CoinDraw }) => (
  <>
    <Path d={coin.disc} fill={COIN_COLOR} opacity={coin.opacity} />
    <Path
      d={coin.ring}
      fill={COIN_MARK_COLOR}
      fillRule="evenodd"
      opacity={coin.opacity}
    />
  </>
);

export const BrandAvatar = ({
  isAnimated = false,
  size = 40,
  state = "idle",
}: {
  isAnimated?: boolean;
  size?: number;
  state?: BrandAvatarState;
}) => {
  const id = useId();
  const isMotionReduced = useReducedMotion();
  const frame = useFrame(state, seedOf(id), !isAnimated || isMotionReduced);
  const mask = `${id}slot`;
  const shine = `${id}shine`;
  const coin = `${id}coin`;

  return (
    <Svg
      accessible={false}
      height={size}
      style={{ overflow: "visible" }}
      viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
      width={size}
    >
      <Defs>
        <Mask
          height={MASK_SIZE}
          id={mask}
          maskUnits="userSpaceOnUse"
          width={MASK_SIZE}
          x={-MASK_MARGIN}
          y={-MASK_MARGIN}
        >
          <Rect
            fill="white"
            height={MASK_SIZE}
            width={MASK_SIZE}
            x={-MASK_MARGIN}
            y={-MASK_MARGIN}
          />
          <Path d={frame.slot} fill="black" />
        </Mask>
        <ClipPath id={shine}>
          <Path d={frame.front} />
        </ClipPath>
        <ClipPath id={coin}>
          <Path d={frame.coinClip} />
        </ClipPath>
      </Defs>
      <Path d={frame.body} fill={MARK_COLOR} mask={`url(#${mask})`} />
      <G clipPath={`url(#${shine})`}>
        <Path
          d={frame.shine.d}
          fill={SHINE_COLOR}
          mask={`url(#${mask})`}
          opacity={frame.shine.opacity}
        />
      </G>
      <Path
        d={frame.nose.d}
        fill={EYE_INK}
        fillRule="evenodd"
        opacity={frame.nose.opacity}
      />
      {frame.eyes.map((eye) => {
        const isFilled = EYE_STYLES[eye.slot] === "fill";

        return (
          <Path
            d={eye.d}
            fill={isFilled ? EYE_INK : "none"}
            key={eye.slot}
            opacity={eye.opacity}
            stroke={isFilled ? "none" : EYE_INK}
            strokeLinecap="round"
            strokeWidth={EYE_STROKE_WIDTH}
          />
        );
      })}
      <G clipPath={`url(#${coin})`}>
        <Coin coin={frame.drop} />
      </G>
      {frame.coins.map((open, index) => (
        <Coin coin={open} key={`coin-${index}`} />
      ))}
      {frame.sparks.map((spark, index) => (
        <Path
          d={spark.d}
          fill={SPARK_COLOR}
          key={`spark-${index}`}
          opacity={spark.opacity}
        />
      ))}
    </Svg>
  );
};
