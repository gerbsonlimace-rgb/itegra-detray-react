import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-xl font-medium text-gray-800">Dashboard</h1>
      </div>
    </Layout>
  );
};

export default Dashboard;
