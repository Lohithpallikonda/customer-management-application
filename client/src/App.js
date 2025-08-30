
import { Routes, Route, Link } from 'react-router-dom';
import CustomerListPage from './pages/CustomerListPage';
import CustomerDetailPage from './pages/CustomerDetailPage';
import CustomerFormPage from './pages/CustomerFormPage';
import './App.css';

function App() {
  return (
    <div className="site-container">
      <header className="site-header">
        <h1>Qwipo Customer Hub</h1>
        <nav>
          <Link to="/">Customer List</Link>
          <Link to="/add">Add Customer</Link>
        </nav>
      </header>
      
      <main className="site-content">
        <Routes>
          <Route path="/" element={<CustomerListPage />} />
          <Route path="/customer/:id" element={<CustomerDetailPage />} />
          <Route path="/add" element={<CustomerFormPage />} />
          <Route path="/edit/:id" element={<CustomerFormPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>Customer Management App © 2025</p>
      </footer>
    </div>
  );
}

export default App;