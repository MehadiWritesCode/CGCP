import { ChevronDown } from "lucide-react";
import { forwardRef } from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  placeholder: string;
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ placeholder, disabled, error, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        disabled={disabled}
        className={`w-full h-11 rounded-xl border px-3 pr-9 text-sm bg-white appearance-none transition-all outline-none
          focus:ring-2 focus:ring-green-500 focus:border-transparent
          disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
          ${error ? "border-red-300 bg-red-50" : "border-gray-200 text-gray-800"}
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  ),
);
Select.displayName = "Select";
