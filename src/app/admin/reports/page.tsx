import ReportsDashboard from "@/components/admin/ReportsDashboard";

export const metadata = {
  title: "Laporan Keuangan | PapanMe Admin",
  description: "Dashboard analisis performa bisnis dan keuangan.",
};

export default function ReportsPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <ReportsDashboard />
    </div>
  );
}
