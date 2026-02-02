import { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface CustomDatePickerProps {
    label: string;
    selected: Date;
    onChange: (date: Date) => void;
    minDate?: Date;
    maxDate?: Date;
    startDate?: Date; // For range selection logic if needed
    endDate?: Date;
    selectsStart?: boolean;
    selectsEnd?: boolean;
}

export const CustomDatePicker = ({
    label,
    selected,
    onChange,
    minDate,
    maxDate,
    startDate,
    endDate,
    selectsStart,
    selectsEnd
}: CustomDatePickerProps) => {

    // Custom Input Component to match the design
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const CustomInput = forwardRef(({ value, onClick }: any, ref: any) => (
        <div
            className="relative group cursor-pointer"
            onClick={onClick}
            ref={ref}
        >
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</span>
            </div>
            <div className={`
                flex items-center justify-between
                pl-16 pr-3 py-2 
                text-sm font-medium text-slate-700
                bg-white border transition-all duration-200
                w-72 rounded-xl shadows-sm
                group-hover:border-blue-400 group-hover:shadow-md
                focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500
                ${false ? 'border-red-500 bg-red-50' : 'border-slate-200'}
            `}>
                <span>{value}</span>
                <CalendarIcon size={16} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
            </div>
        </div>
    ));

    return (
        <DatePicker
            selected={selected}
            onChange={(date: Date | null) => { if (date) onChange(date); }}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={15}
            dateFormat="MMM d, yyyy h:mm aa"
            customInput={<CustomInput />}
            minDate={minDate}
            maxDate={maxDate}
            selectsStart={selectsStart}
            selectsEnd={selectsEnd}
            startDate={startDate}
            endDate={endDate}
            popperClassName="premium-datepicker-popper"
            calendarClassName="premium-calendar"
            dayClassName={(date) =>
                date.getDate() === selected?.getDate() && date.getMonth() === selected?.getMonth()
                    ? "custom-selected-day"
                    : "custom-day"
            }
            renderCustomHeader={({
                date,
                decreaseMonth,
                increaseMonth,
                prevMonthButtonDisabled,
                nextMonthButtonDisabled,
            }) => (
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
                    <span className="text-slate-800 font-bold text-base">
                        {format(date, "MMMM yyyy")}
                    </span>
                    <div className="flex space-x-2">
                        <button
                            onClick={decreaseMonth}
                            disabled={prevMonthButtonDisabled}
                            className="p-1 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-30"
                        >
                            <ChevronLeft size={18} className="text-slate-600" />
                        </button>
                        <button
                            onClick={increaseMonth}
                            disabled={nextMonthButtonDisabled}
                            className="p-1 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-30"
                        >
                            <ChevronRight size={18} className="text-slate-600" />
                        </button>
                    </div>
                </div>
            )}
        />
    );
};
