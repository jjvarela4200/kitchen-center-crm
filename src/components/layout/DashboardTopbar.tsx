export function DashboardTopbar({ title }: { title?: string }) {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 flex-shrink-0">
      {title && <h1 className="text-base font-semibold text-gray-900">{title}</h1>}
      <div className="ml-auto flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <span className="text-xs font-semibold text-blue-700">A</span>
        </div>
      </div>
    </header>
  );
}
