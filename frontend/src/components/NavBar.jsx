import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="brand">MediSlot</span>

      {!token && <Link to="/">Login</Link>}

      {token && role === 'patient' && (
        <>
          <Link to="/book">Book Appointment</Link>
          <Link to="/my-appointments">My Appointments</Link>
        </>
      )}

      {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}

      {token && (
        <button className="logout" onClick={handleLogout}>
          Logout ({user?.name})
        </button>
      )}
    </nav>
  );
}

export default NavBar;