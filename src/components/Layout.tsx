import TopNav from "@/components/TopNav";
import FloatingCalcButton from "@/components/FloatingCalcButton";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="pt-14" style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}>
        {children}
      </main>
      <FloatingCalcButton />
    </div>
  );
};

export default Layout;
