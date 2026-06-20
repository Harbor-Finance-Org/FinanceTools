import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "../components/Layout";
import { LandingPage } from "./LandingPage";
import { getAccentColor, getReadableTextColor } from "./accentColor";
import { tools } from "../data/tools";
import { CompoundInterestPage } from "../tools/compound-interest/CompoundInterestPage";
import { LoanCalculatorPage } from "../tools/loan-calculator/LoanCalculatorPage";

export function App() {
  useEffect(() => {
    const accentColor = getAccentColor();
    document.documentElement.style.setProperty("--color-accent", accentColor);
    document.documentElement.style.setProperty(
      "--color-accent-contrast",
      getReadableTextColor(accentColor),
    );
  }, []);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage tools={tools} />} />
        <Route
          path="/tools/compound-interest"
          element={<CompoundInterestPage />}
        />
        <Route path="/tools/loan-calculator" element={<LoanCalculatorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
