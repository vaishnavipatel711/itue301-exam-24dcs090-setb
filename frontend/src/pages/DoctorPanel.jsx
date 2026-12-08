// Needs a default export so React.lazy can load it
function DoctorPanel() {
  return (
    <div className="page">
      <h2>Doctor Panel</h2>
      <p>Appointment status updates will appear here.</p>
    </div>
  );
}

export default DoctorPanel;