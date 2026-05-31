// ui/Section.tsx
export function Section({
  title,
  badge,
  action,
  children,
}: {
  title: string;
  badge?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm overflow-hidden -mx-4 md:mx-0">
      <div className="px-4 pt-4 pb-3 md:border-b md:border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-gray-800">
            {title}
          </span>
          {badge && (
            <span className="text-[11px] text-gray-400 font-normal">
              {badge}
            </span>
          )}
        </div>
        {action}
      </div>
      <div className="px-4 py-3 space-y-3">{children}</div>
    </div>
  );
}
