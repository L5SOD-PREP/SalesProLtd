import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import SaleForm from '../components/SaleForm';
import SaleTable from '../components/SaleTable';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Sales() {
  const [refresh, setRefresh] = useState(0);
  const [editSale, setEditSale] = useState(null);
  const [loadingSale, setLoadingSale] = useState(false);

  const handleSuccess = useCallback(() => {
    setRefresh((r) => r + 1);
    setEditSale(null);
  }, []);

  const handleEdit = async (invoiceNumber) => {
    setLoadingSale(true);
    try {
      const res = await api.get(`/sales/${invoiceNumber}`);
      const data = res.data.data || [];
      if (data.length > 0) {
        const saleInfo = { ...data[0], items: data };
        setEditSale(saleInfo);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      // silent
    } finally {
      setLoadingSale(false);
    }
  };

  const handleCancelEdit = () => {
    setEditSale(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Sales Management</h1>

      {loadingSale ? (
        <div className="py-8 flex justify-center">
          <LoadingSpinner size="lg" text="Loading sale details..." />
        </div>
      ) : (
        <>
          {editSale && (
            <div className="mb-4 flex items-center gap-2 text-sm text-secondary">
              <span>Editing Sale #{editSale.invoiceNumber}</span>
              <button
                onClick={handleCancelEdit}
                className="underline hover:text-primary"
              >
                Cancel
              </button>
            </div>
          )}

          <SaleForm onSuccess={handleSuccess} editSale={editSale} key={editSale?.invoiceNumber || 'new'} />
        </>
      )}

      <div className="mt-6">
        <SaleTable refresh={refresh} onEdit={handleEdit} />
      </div>
    </div>
  );
}
