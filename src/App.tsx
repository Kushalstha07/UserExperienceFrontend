import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Register from "./pages/Register";
import ContractDetail from "./pages/ContractDetail";
import BudgetMap from "./pages/BudgetMap";
import WardExplorer from "./pages/WardExplorer";
import StaffLogin from "./pages/StaffLogin";
import NotFound from "./pages/NotFound";
import ContractorLogin from "./pages/ContractorLogin";
import AskOffice from "./pages/AskOffice";
import Hearings from "./pages/Hearings";
import About from "./pages/About";
import Help from "./pages/Help";
import WardProfile from "./pages/WardProfile";
import PalikaBudget from "./pages/PalikaBudget";
import CompareContracts from "./pages/CompareContracts";
import ContractUpdates from "./pages/ContractUpdates";
import Documents from "./pages/Documents";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="/*"
          element={
            <>
              <Header />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Register />} />
                <Route path="/contracts/:id" element={<ContractDetail />} />
                <Route path="/budget" element={<BudgetMap />} />
                <Route path="/explorer" element={<WardExplorer />} />
                <Route path="/login" element={<StaffLogin />} />
                <Route path="/contractor-login" element={<ContractorLogin />} />
                <Route path="/ask" element={<AskOffice />} />
                <Route path="/hearings" element={<Hearings />} />
                <Route path="/about" element={<About />} />
                <Route path="/help" element={<Help />} />
                <Route path="/wards/suryabinayak-7" element={<WardProfile />} />
                <Route path="/budget/suryabinayak" element={<PalikaBudget />} />
                <Route path="/compare" element={<CompareContracts />} />
                <Route path="/contracts/:id/updates" element={<ContractUpdates />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Footer />
            </>
          }
        />
      </Routes>
    </>
  );
}
