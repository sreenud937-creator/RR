import { formatCurrency } from '../../utils/trainHelpers';

export const CategoryBarChart = ({ data = [] }) => {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
      <h3 className="font-bold text-navy-900 text-sm mb-4">Fleet Distribution by Category</h3>
      <div className="space-y-3">
        {data.map((item) => {
          const pct = Math.round((item.count / max) * 100);
          return (
            <div key={item._id}>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>{item._id}</span>
                <span>{item.count} trains</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-railway-600 to-accent-500 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BookingSplitChart = ({ confirmed = 0, cancelled = 0 }) => {
  const total = Math.max(1, confirmed + cancelled);
  const confPct = Math.round((confirmed / total) * 100);
  const canPct = 100 - confPct;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-navy-900 text-sm mb-1">Booking Confirmation vs Cancellation</h3>
        <p className="text-xs text-slate-500">Live proportion across {confirmed + cancelled} reservations</p>
      </div>

      <div className="my-6">
        <div className="h-5 rounded-full overflow-hidden flex bg-slate-100">
          <div
            className="bg-emerald-500 transition-all duration-500"
            style={{ width: `${confPct}%` }}
          />
          <div
            className="bg-rose-500 transition-all duration-500"
            style={{ width: `${canPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-bold mt-3">
          <span className="text-emerald-700">Confirmed: {confirmed} ({confPct}%)</span>
          <span className="text-rose-600">Cancelled: {cancelled} ({canPct}%)</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="p-3 rounded-xl bg-emerald-50">
          <p className="text-lg font-extrabold text-emerald-700">{confPct}%</p>
          <p className="text-[11px] text-emerald-800 font-semibold">Fulfillment Rate</p>
        </div>
        <div className="p-3 rounded-xl bg-rose-50">
          <p className="text-lg font-extrabold text-rose-700">{canPct}%</p>
          <p className="text-[11px] text-rose-800 font-semibold">Cancellation Rate</p>
        </div>
      </div>
    </div>
  );
};

export const DailyRevenueChart = ({ daily = [] }) => {
  const maxRev = Math.max(100, ...daily.map((d) => d.revenue));
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
      <h3 className="font-bold text-navy-900 text-sm mb-4">Daily Demonstration Revenue Trend</h3>
      {daily.length === 0 ? (
        <p className="text-xs text-slate-400">No booking revenue records yet.</p>
      ) : (
        <div className="flex items-end gap-3 h-44 pt-4 overflow-x-auto">
          {daily.map((d) => {
            const heightPct = Math.max(10, Math.round((d.revenue / maxRev) * 100));
            return (
              <div key={d._id} className="flex-1 min-w-[56px] flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-navy-900">{formatCurrency(d.revenue)}</span>
                <div className="w-full h-28 bg-slate-100 rounded-xl flex items-end p-1">
                  <div
                    className="w-full bg-railway-600 rounded-lg transition-all duration-500"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-medium">{d._id.slice(5)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
