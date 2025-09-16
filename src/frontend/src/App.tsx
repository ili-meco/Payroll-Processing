import React from 'react';
import PayslipDashboard from './components/PayslipDashboard';
import './App.css';

function App() {
  // In a real implementation, these would come from authentication context
  const mockUserId = 'user123';
  const mockEmployeeId = 'emp456';

  return (
    <div className="App">
      <header className="App-header">
        <h1>Payroll Document Processing</h1>
        <p>Access your historical payslips in standardized format</p>
      </header>
      <main>
        <PayslipDashboard userId={mockUserId} employeeId={mockEmployeeId} />
      </main>
    </div>
  );
}

export default App;