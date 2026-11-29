import "./scenery.css";

/**
 * The backdrop behind the whole page: a game-style landscape fixed to the
 * screen. Scrolling down slides the hills and clouds sideways at different
 * speeds and runs the sky from sunrise to night. All of the motion is in
 * scenery.css; this file is only the shapes.
 */
export function Scenery() {
  return (
    <div aria-hidden className="scenery">
      <div className="scenery-stars" />
      <div className="scenery-sun" />
      <div className="scenery-clouds">
        <span style={{ top: "12%", left: "8%", width: "34vmin" }} />
        <span style={{ top: "26%", left: "70%", width: "26vmin" }} />
        <span style={{ top: "8%", left: "130%", width: "40vmin" }} />
      </div>
      <div className="scenery-ground">
        <svg className="scenery-mountains" viewBox="0 0 1200 200" preserveAspectRatio="none">
          <path d="M0 200V130L120 40l100 80L330 20l140 120 90-70 140 80L820 30l140 100 100-70 140 80v60Z" />
        </svg>
        <svg className="scenery-hills" viewBox="0 0 1200 200" preserveAspectRatio="none">
          <path d="M0 110C100 30 200 30 300 110S500 190 600 110 800 30 900 110s200 80 300 0v90H0Z" />
        </svg>
        <svg className="scenery-grass" viewBox="0 0 1200 200" preserveAspectRatio="none">
          <path d="M0 140C75 80 150 80 225 140s150 60 225 0 150-60 225 0 150 60 225 0 150-60 225 0 75 30 75 30v30H0Z" />
        </svg>
      </div>
    </div>
  );
}
