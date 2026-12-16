const STATUS_CLASS_MAP = {
  Pending: 'status-pending',
  Confirmed: 'status-confirmed',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_CLASS_MAP[status] || 'status-pending';
  return <span className={`status-badge ${cls}`}>{status}</span>;
};

export default StatusBadge;
