import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Requirements from "./pages/Requirements";
import Schedule from "./pages/Schedule";
import Setup from "./pages/Setup";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";

import AppLayout from "./pages/AppLayout";

function WithLayout({ children }) {
  return <AppLayout>{children}</AppLayout>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<WithLayout><Dashboard /></WithLayout>} />
        <Route path="/setup" element={<WithLayout><Setup /></WithLayout>} />
        <Route path="/employees" element={<WithLayout><Employees /></WithLayout>} />
        <Route path="/requirements" element={<WithLayout><Requirements /></WithLayout>} />
        <Route path="/schedule" element={<WithLayout><Schedule /></WithLayout>} />
        <Route path="/profile" element={<WithLayout><Profile /></WithLayout>} />
        <Route path="/reports" element={<WithLayout><Reports /></WithLayout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;