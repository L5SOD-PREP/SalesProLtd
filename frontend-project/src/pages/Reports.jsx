import { useState, useEffect } from 'react';
import api from '../api/axios';
import ReportCards from '../components/ReportCards';
import { FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Reports() {
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [dailyRes, weeklyRes, monthlyRes] = await Promise.all([
        api.get('/reports/daily'),
        api.get('/reports/weekly'),
        api.get('/reports/monthly'),
      ]);
      setDaily(dailyRes.data.data);
      setWeekly(weeklyRes.data.data);
      setMonthly(monthlyRes.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data, fileName) => {
    if (!data) {
      toast.error('No data to export');
      return;
    }

    const headers = Object.keys(data || {}).filter(k => k !== 'id');
    const csvContent = [
      headers.join(','),
      headers.map(h => data[h] || '').join(','),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported as CSV');
  };

  const exportToTXT = (data, fileName) => {
    if (!data) {
      toast.error('No data to export');
      return;
    }

    let content = `${fileName}\n`;
    content += `Generated: ${new Date().toLocaleString()}\n\n`;
    content += Object.entries(data || {})
      .filter(([k]) => k !== 'id')
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported as TXT');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary mb-2">Reports</h1>
        <p className="text-gray-600">View and export your sales reports in different time periods.</p>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
            <h2 className="text-xl font-bold text-primary">Daily Report</h2>
            <div className="flex gap-2">
              <button
                onClick={() => exportToCSV(daily, 'daily-report')}
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> CSV
              </button>
              <button
                onClick={() => exportToTXT(daily, 'daily-report')}
                className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> TXT
              </button>
            </div>
          </div>
          <ReportCards data={daily} loading={loading} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
            <h2 className="text-xl font-bold text-primary">Weekly Report</h2>
            <div className="flex gap-2">
              <button
                onClick={() => exportToCSV(weekly, 'weekly-report')}
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> CSV
              </button>
              <button
                onClick={() => exportToTXT(weekly, 'weekly-report')}
                className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> TXT
              </button>
            </div>
          </div>
          <ReportCards data={weekly} loading={loading} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
            <h2 className="text-xl font-bold text-primary">Monthly Report</h2>
            <div className="flex gap-2">
              <button
                onClick={() => exportToCSV(monthly, 'monthly-report')}
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> CSV
              </button>
              <button
                onClick={() => exportToTXT(monthly, 'monthly-report')}
                className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                <FiDownload size={16} /> TXT
              </button>
            </div>
          </div>
          <ReportCards data={monthly} loading={loading} />
        </div>
      </div>

      <div className="flex gap-3 justify-center pt-4">
        <button
          onClick={fetchReports}
          className="bg-primary text-white px-8 py-2.5 rounded-lg hover:bg-secondary transition-colors font-medium"
        >
          Refresh All Reports
        </button>
      </div>
    </div>
  );
}
