/**
 * The welcome backdrop a theme asks for with `welcomeBackdrop: 'circles'`: the circles
 * mark in the bottom-left corner of the welcome column, clear of the greeting and the
 * composer that sit at its centre. Decorative only, so it is hidden from assistive technology
 * and takes no pointer events; it does not move, so it keeps still under
 * `prefers-reduced-motion` by construction. The path is relative, as the sign-in page's logo
 * is, so a deployment base path serves it too.
 */
export default function CirclesBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-welcome-backdrop="circles"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <img
        src="assets/circles.svg"
        alt=""
        decoding="async"
        className="absolute bottom-0 left-0 h-[25%] select-none"
      />
    </div>
  );
}
