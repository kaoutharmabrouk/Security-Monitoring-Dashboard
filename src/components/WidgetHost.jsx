import { useEffect, useRef } from "react";

// Affiche un widget JavaScript dans l'application React
export default function WidgetHost({ mount }) {
  const ref = useRef(null);
  useEffect(() => mount(ref.current), [mount]);
  return <div ref={ref} />;
}
