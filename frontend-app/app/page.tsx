import CommodityChart from "./components/CommodityChart";
import Description from "./components/Description";
import UsersTable from "./components/UsersTable";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Commodity Dashboard</h1>
            <p className="text-gray-400 mt-1">Global Price Index Analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
              Export Data
            </button>
          </div>
        </div>
        
        <CommodityChart />
        <Description />
        <UsersTable />
        
        <footer className="mt-12 pt-6 border-t border-gray-800 text-center text-gray-500 text-sm">
          <p>© 2025 Commodity Price Index Dashboard. All data sourced from Alpha Vantage API.</p>
        </footer>
      </div>
    </main>
  );
}
