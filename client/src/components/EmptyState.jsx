import { TrainFront } from 'lucide-react';

const EmptyState = ({
  title = 'No results found',
  description = 'Try adjusting your filters or selecting a different route or date.',
  actionLabel,
  onAction,
}) => (
  <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
    <div className="w-14 h-14 rounded-2xl bg-railway-50 text-railway-600 flex items-center justify-center mb-4">
      <TrainFront className="w-7 h-7" />
    </div>
    <h3 className="text-lg font-bold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-500 max-w-md mt-1.5">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 px-5 py-2.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-sm font-semibold transition"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
