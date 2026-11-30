import '../styles/components/Icons.css'; // el componente trae su propio CSS: quien lo use no tiene que acordarse
// Un solo componente para todos los iconos: consistencia (Nielsen #4). Color = currentColor.
export default function Icon({ name }) {
  return <span className={`icon i-${name}`} aria-hidden="true" />;
}
