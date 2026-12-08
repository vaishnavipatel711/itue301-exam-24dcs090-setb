// Colour for each status pill
const STATUS_COLORS = {
  booked: '#2563eb',            // blue
  'checked-in': '#0d9488',      // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a',         // green
  cancelled: '#6b7280',         // grey
};

// ISO date -> DD/MM/YYYY (dates are stored at midnight UTC, so we read the UTC parts)
const formatDate = (value) => {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
};

// Presentational component: it only shows data and calls onCancel. It never calls the API.
function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <div className="card">
      <div className="card-top">
        <strong>{appointmentNo}</strong>
        <span className="pill" style={{ backgroundColor: STATUS_COLORS[status] }}>
          {status}
        </span>
      </div>

      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time: {timeSlot}</p>
      <p>
        Visit: {visitType}
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      </p>
      <p>Fee: ₹{fee}</p>

      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </div>
  );
}

export default AppointmentCard;