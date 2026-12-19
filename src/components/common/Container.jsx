export default function Container({ children, className = '', as: Component = 'div' }) {
  return <Component className={`container-app ${className}`}>{children}</Component>;
}
