import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Controlled inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [result, setResult] = useState(null); // { ok: true/false, text: '...' }
  const [submitting, setSubmitting] = useState(false);

  // Load the doctor list once
  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await fetch(`${API}/doctors`);
        const data = await res.json();
        setDoctors(data.doctors || []);
      } catch {
        setResult({ ok: false, text: 'Could not load doctors' });
      } finally {
        setLoadingDoctors(false);
      }
    };
    loadDoctors();
  }, []);

  // Payable fee is DERIVED during render (no separate state variable).
  // It updates automatically whenever doctorId or visitType changes.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setResult({ ok: true, text: `Booked! Your appointment number is ${data.appointment.appointmentNo}` });
      } else {
        setResult({ ok: false, text: data.message }); // e.g. "This slot is already booked for the doctor"
      }
    } catch {
      setResult({ ok: false, text: 'Cannot reach the server' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) return <div className="page"><p>Loading doctors...</p></div>;

  return (
    <div className="page narrow">
      <h2>Book Appointment</h2>

      <form onSubmit={handleSubmit} className="form">
        <label>Doctor</label>
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
          <option value="">-- Select doctor --</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} disabled={!d.isAvailable}>
              {d.name} ({d.specialization}) - ₹{d.consultationFee}
              {!d.isAvailable ? ' - unavailable' : ''}
            </option>
          ))}
        </select>

        <label>Date</label>
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Time slot</label>
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {TIME_SLOTS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <label>Visit type</label>
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">in-person</option>
          <option value="video">video</option>
        </select>

        <p className="fee">Payable fee: ₹{payableFee !== null ? payableFee : '___'}</p>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>

      {result && <p className={result.ok ? 'message ok' : 'message'}>{result.text}</p>}
    </div>
  );
}

export default BookAppointmentPage;