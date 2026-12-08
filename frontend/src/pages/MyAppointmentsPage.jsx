import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters (applied on the already-fetched array, no new API request)
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const loadAppointments = async () => {
      try {
        const res = await fetch(`${API}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('Request failed');

        const data = await res.json();
        setAppointments(data.appointments);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false); // always runs, success or failure
      }
    };

    loadAppointments();
  }, [token]);

  // The card calls onCancel(appointmentNo); we find the full record to get its _id
  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!appt) return;

    try {
      const res = await fetch(`${API}/appointments/${appt._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        alert(data.message);
        return;
      }

      // Replace only that appointment in state (no full re-fetch)
      setAppointments((prev) => prev.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
    } catch {
      alert('Cannot reach the server');
    }
  };

  // Both filters combined
  const filtered = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  if (loading) return <div className="page"><p>Loading your appointments...</p></div>;
  if (error) return <div className="page"><p className="message">{error}</p></div>;

  return (
    <div className="page">
      <h2>My Appointments</h2>

      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          <option>booked</option>
          <option>checked-in</option>
          <option>in-consultation</option>
          <option>completed</option>
          <option>cancelled</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option>All</option>
          <option>in-person</option>
          <option>video</option>
        </select>
      </div>

      {filtered.length === 0 && <p>No appointments found.</p>}

      <div className="card-list">
        {filtered.map((a) => (
          <AppointmentCard
            key={a._id}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorId ? a.doctorId.name : 'Unknown'}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyAppointmentsPage;