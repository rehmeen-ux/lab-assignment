const colors = {
  low: { backgroundColor: '#e0f4e9', color: '#196144' },
  medium: { backgroundColor: '#fff1cf', color: '#80570b' },
  high: { backgroundColor: '#ffe4e7', color: '#a3293b' },
};
export default function Badge({ children, priority }) {
  return <span className="priority-badge" style={colors[priority]}>{children}</span>;
}
