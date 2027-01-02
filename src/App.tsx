import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Onboarding from "./components/Onboarding";
import StaffLayout from "./components/StaffLayout";
import ContractorLayout from "./components/ContractorLayout";
import { hideSplash } from "./lib/splash";
import { StaffProvider } from "./staff-context";
import Home from "./pages/Home";
import Register from "./pages/Register";
import ContractDetail from "./pages/ContractDetail";
import BudgetMap from "./pages/BudgetMap";
import WardExplorer from "./pages/WardExplorer";
import StaffLogin from "./pages/StaffLogin";
import NotFound from "./pages/NotFound";
import DashboardPage from "./pages/staff/DashboardPage";
import StaffContracts from "./pages/staff/StaffContracts";
import StaffMeasurements from "./pages/staff/StaffMeasurements";
import StaffBills from "./pages/staff/StaffBills";
import StaffDocuments from "./pages/staff/StaffDocuments";
import StaffQuestions from "./pages/staff/StaffQuestions";
import StaffPublished from "./pages/staff/StaffPublished";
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
import ContractorDashboard from "./pages/contractor/ContractorDashboard";
import MyContracts from "./pages/contractor/MyContracts";
import SubmitProgress from "./pages/contractor/SubmitProgress";
import SubmitBill from "./pages/contractor/SubmitBill";
import ContractorPayments from "./pages/contractor/ContractorPayments";
import EngineerQueries from "./pages/contractor/EngineerQueries";
import CompanyProfile from "./pages/contractor/CompanyProfile";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  // the first route is on screen: let the splash go
  useEffect(() => {
    hideSplash();
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<StaffProvider><StaffLayout /></StaffProvider>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/staff/contracts" element={<StaffContracts />} />
          <Route path="/staff/measurements" element={<StaffMeasurements />} />
          <Route path="/staff/bills" element={<StaffBills />} />
          <Route path="/staff/documents" element={<StaffDocuments />} />
          <Route path="/staff/questions" element={<StaffQuestions />} />
          <Route path="/staff/published" element={<StaffPublished />} />
        </Route>

        <Route element={<ContractorLayout />}>
          <Route path="/contractor" element={<ContractorDashboard />} />
          <Route path="/contractor/contracts" element={<MyContracts />} />
          <Route path="/contractor/progress" element={<SubmitProgress />} />
          <Route path="/contractor/bills" element={<SubmitBill />} />
          <Route path="/contractor/payments" element={<ContractorPayments />} />
          <Route path="/contractor/queries" element={<EngineerQueries />} />
          <Route path="/contractor/profile" element={<CompanyProfile />} />
        </Route>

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
              <Onboarding />
            </>
          }
        />
      </Routes>
    </>
  );
}
