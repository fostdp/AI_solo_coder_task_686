import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import History from "@/pages/History";
import EfficiencyDashboard from "@/pages/EfficiencyDashboard";
import "@/index.css";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<History />} />
        <Route path="/efficiency" element={<EfficiencyDashboard />} />
      </Routes>
    </Router>
  );
}
