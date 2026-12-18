const SkeletonCard = () => (
  <div className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse space-y-4">
    <div className="flex items-center justify-between">
      <div className="h-5 w-48 bg-slate-200 rounded-md" />
      <div className="h-5 w-24 bg-slate-200 rounded-full" />
    </div>
    <div className="grid grid-cols-3 gap-4">
      <div className="h-10 bg-slate-100 rounded-lg" />
      <div className="h-10 bg-slate-100 rounded-lg" />
      <div className="h-10 bg-slate-100 rounded-lg" />
    </div>
    <div className="flex gap-2">
      <div className="h-12 w-28 bg-slate-100 rounded-xl" />
      <div className="h-12 w-28 bg-slate-100 rounded-xl" />
      <div className="h-12 w-28 bg-slate-100 rounded-xl" />
    </div>
  </div>
);

export default SkeletonCard;
