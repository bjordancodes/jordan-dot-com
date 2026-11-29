import type { CSSProperties } from "react";
import "./cat-model.css";

/**
 * The cat, drawn entirely in CSS. Five drawings share one box: standing
 * (also used for walking and jumping), sitting, curled up asleep, and a
 * front view and back view that he passes through when he turns around.
 * These numbers pick the drawing, set as CSS custom properties on any
 * ancestor:
 *
 *   --sit    1 = sitting drawing
 *   --curl   1 = curled-up drawing
 *   --front  1 = facing the viewer
 *   --back   1 = facing away (standing shows when all four are 0)
 *   --tilt   degrees the standing body pitches in a jump (negative = nose up)
 *
 * The standing drawing is a jointed skeleton. Its joint angles come from
 * standPose() in catPose.ts, which also sets them as custom properties.
 *
 * Colors and proportions are the variables at the top of cat-model.css.
 */

function Head() {
  return (
    <div className="cm-head">
      <i className="cm-ear cm-ear-l" />
      <i className="cm-ear cm-ear-r" />
      <i className="cm-cheek cm-cheek-l" />
      <i className="cm-cheek cm-cheek-r" />
      <div className="cm-skull">
        <i className="cm-brow cm-brow-1" />
        <i className="cm-brow cm-brow-2" />
        <i className="cm-brow cm-brow-3" />
        <i className="cm-blaze" />
        <i className="cm-muzzle" />
      </div>
      <i className="cm-eye cm-eye-l" />
      <i className="cm-eye cm-eye-r" />
      <i className="cm-nose" />
      <i className="cm-mouth" />
    </div>
  );
}

/** Whiskers sit outside the outlined layer so they stay thin. */
function Whiskers() {
  return (
    <div className="cm-head cm-whiskers">
      <i className="cm-whisker cm-whisker-l1" />
      <i className="cm-whisker cm-whisker-l2" />
      <i className="cm-whisker cm-whisker-r1" />
      <i className="cm-whisker cm-whisker-r2" />
    </div>
  );
}

/**
 * The fur. One SVG filter laid over each whole drawing, so the strands run
 * unbroken across the separate body parts and hide where they join. It also
 * roughens every edge slightly so the outline reads as fluff, not vinyl.
 */
function FurFilter() {
  return (
    <svg className="cm-defs" width="0" height="0" aria-hidden>
      <defs>
        <filter
          id="cm-fur"
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
          colorInterpolationFilters="sRGB"
        >
          {/* Fluffy edge: nudge every pixel by a little noise. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="2" seed="3" result="wobble" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="wobble"
            scale="3.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="fluffed"
          />
          {/* Strands: noise stretched along the body, split into dark and light hairs. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.5" numOctaves="3" seed="7" result="strands" />
          <feColorMatrix
            in="strands"
            type="matrix"
            values="0 0 0 0 0.42  0 0 0 0 0.17  0 0 0 0 0.02  1.5 0 0 0 -0.62"
            result="dark"
          />
          <feColorMatrix
            in="strands"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.82  0 1.5 0 0 -0.66"
            result="light"
          />
          <feComposite in="dark" in2="fluffed" operator="in" result="darkFur" />
          <feComposite in="light" in2="fluffed" operator="in" result="lightFur" />
          <feMerge>
            <feMergeNode in="fluffed" />
            <feMergeNode in="darkFur" />
            <feMergeNode in="lightFur" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

function HindLeg({ leg, far }: { leg: "bn" | "bf"; far?: boolean }) {
  return (
    <div className={`cm-j cm-j1 cm-hindleg cm-${leg}${far ? " cm-far" : ""}`}>
      <i className="cm-seg cm-thighseg" />
      <div className="cm-j cm-j2">
        <i className="cm-seg cm-shinseg" />
        <div className="cm-j cm-j3">
          <i className="cm-seg cm-footseg" />
        </div>
      </div>
    </div>
  );
}

function ForeLeg({ leg, far }: { leg: "fn" | "ff"; far?: boolean }) {
  return (
    <div className={`cm-j cm-j1 cm-foreleg cm-${leg}${far ? " cm-far" : ""}`}>
      <i className="cm-seg cm-armseg" />
      <div className="cm-j cm-j2">
        <i className="cm-seg cm-forearmseg" />
        <div className="cm-j cm-j3">
          <i className="cm-seg cm-pawseg" />
        </div>
      </div>
    </div>
  );
}

/**
 * The standing skeleton: hips -> belly -> chest -> neck -> head, with the
 * legs hanging off the hips and chest. Order matters: later parts are drawn
 * on top, so far-side legs come first and near-side legs last.
 */
function StandRig({ whiskersOnly }: { whiskersOnly?: boolean }) {
  const show = !whiskersOnly;
  return (
    <div className="cm-j cm-rig">
      {show && (
        <>
          <div className="cm-j cm-tailj">
            <i className="cm-tail" />
          </div>
          <i className="cm-britch" />
          <HindLeg leg="bf" far />
          <div className="cm-hips">
            <i className="cm-stripes" />
          </div>
        </>
      )}
      <div className="cm-j cm-lumbar">
        {show && (
          <>
            <div className="cm-belly">
              <i className="cm-under" />
              <i className="cm-stripes" />
            </div>
            <i className="cm-fringe" />
          </>
        )}
        <div className="cm-j cm-thorax">
          {show && (
            <>
              <ForeLeg leg="ff" far />
              <div className="cm-ribs">
                <i className="cm-under" />
                <i className="cm-stripes" />
              </div>
              <ForeLeg leg="fn" />
              <i className="cm-blade" />
            </>
          )}
          <div className="cm-j cm-neck">
            {show && (
              <>
                <i className="cm-neckfur" />
                <i className="cm-ruff" />
              </>
            )}
            <div className="cm-j cm-headwrap">{show ? <Head /> : <Whiskers />}</div>
          </div>
        </div>
      </div>
      {show && <HindLeg leg="bn" />}
    </div>
  );
}

export function Cat({ style }: { style?: CSSProperties }) {
  return (
    <div className="cm" style={style} aria-hidden>
      <FurFilter />
      <div className="cm-pose cm-stand">
        <div className="cm-ink">
          <StandRig />
        </div>
        {/* The same skeleton again, carrying only the whiskers. */}
        <StandRig whiskersOnly />
      </div>

      <div className="cm-pose cm-sit">
        <div className="cm-ink">
          <i className="cm-tail" />
          <i className="cm-britch" />
          <div className="cm-haunch">
            <i className="cm-chest" />
            <i className="cm-stripes" />
          </div>
          <i className="cm-thigh" />
          <i className="cm-foot" />
          <i className="cm-post cm-far" />
          <i className="cm-post cm-near" />
          <i className="cm-ruff" />
          <Head />
        </div>
        <Whiskers />
      </div>

      <div className="cm-pose cm-front">
        <div className="cm-ink">
          <i className="cm-tail" />
          <i className="cm-fthigh cm-fthigh-l" />
          <i className="cm-fthigh cm-fthigh-r" />
          <div className="cm-fbody">
            <i className="cm-fbelly" />
          </div>
          <i className="cm-ffoot cm-ffoot-l" />
          <i className="cm-ffoot cm-ffoot-r" />
          <i className="cm-post cm-fpost-l" />
          <i className="cm-post cm-fpost-r" />
          <i className="cm-ruff" />
          <Head />
        </div>
        <Whiskers />
      </div>

      <div className="cm-pose cm-back">
        <div className="cm-ink">
          <i className="cm-fthigh cm-fthigh-l" />
          <i className="cm-fthigh cm-fthigh-r" />
          <div className="cm-fbody">
            <i className="cm-stripes" />
          </div>
          <i className="cm-ffoot cm-ffoot-l" />
          <i className="cm-ffoot cm-ffoot-r" />
          <Head />
          <i className="cm-tail" />
        </div>
      </div>

      <div className="cm-pose cm-curl">
        <div className="cm-ink">
          <i className="cm-britch" />
          <div className="cm-ball">
            <i className="cm-stripes" />
          </div>
          <Head />
          <i className="cm-wrap" />
        </div>
        <Whiskers />
      </div>
    </div>
  );
}
