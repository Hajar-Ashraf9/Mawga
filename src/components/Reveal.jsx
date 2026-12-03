import useInView from "../hooks/useInView";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  as: Component = "div",
  distance = 24,
}) {
  const [ref, inView] = useInView();
  const isRtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";

  return (
    <Component
      ref={ref}
      className={`reveal ${isRtl ? "reveal-rtl" : "reveal-ltr"} ${
        inView ? "reveal-visible" : ""
      } ${className}`}
      style={{
        "--reveal-delay": `${delay}ms`,
        "--reveal-distance": `${distance}px`,
      }}
    >
      {children}
    </Component>
  );
}
