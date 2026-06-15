import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import Index from "./pages/Index";

const FlashcardsPage = lazy(() => import("./pages/FlashcardsPage"));
const QuizPage = lazy(() => import("./pages/QuizPage"));
const DrugsPage = lazy(() => import("./pages/DrugsPage"));
const GuidesPage = lazy(() => import("./pages/GuidesPage"));
const MathPage = lazy(() => import("./pages/MathPage"));
const LawsPage = lazy(() => import("./pages/LawsPage"));
const AIChatPage = lazy(() => import("./pages/AIChatPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ProgressPage = lazy(() => import("./pages/ProgressPage"));
const MockExamPage = lazy(() => import("./pages/MockExamPage"));
const CalculatorPage = lazy(() => import("./pages/CalculatorPage"));
const NotebookPage = lazy(() => import("./pages/NotebookPage"));
const MemoryMatchPage = lazy(() => import("./pages/MemoryMatchPage"));
const PillIdPage = lazy(() => import("./pages/PillIdPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const InstallPage = lazy(() => import("./pages/InstallPage"));
const AdminGenerateQuestionsPage = lazy(() => import("./pages/AdminGenerateQuestionsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
          <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/drugs" element={<DrugsPage />} />
              <Route path="/guides" element={<GuidesPage />} />
              <Route path="/math" element={<MathPage />} />
              <Route path="/laws" element={<LawsPage />} />
              <Route path="/ai" element={<AIChatPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/mock-exam" element={<MockExamPage />} />
              <Route path="/calculator" element={<CalculatorPage />} />
              <Route path="/notebook" element={<NotebookPage />} />
              <Route path="/memory-match" element={<MemoryMatchPage />} />
              <Route path="/pill-id" element={<PillIdPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/install" element={<InstallPage />} />
              <Route path="/admin/generate-questions" element={<AdminGenerateQuestionsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
