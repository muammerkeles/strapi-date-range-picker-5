import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { DateRange } from 'react-date-range';
import { useIntl } from "react-intl";
import { format } from "date-fns";
import { enGB } from "date-fns/locale";
import React, { useState, useEffect, useRef, forwardRef } from 'react';
import {
    Box,
    Field,
    Flex,
    Button,
    TextInput
} from '@strapi/design-system';
import { useField } from '@strapi/strapi/admin';

const toDateString = (date) => {
    if (!date) return null;
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .split('T')[0];
};

const formatDateRange = (dates) => {
    if (!dates?.startDate) return '';
    const formatStr = 'dd MMM yyyy';
    const formattedStart = format(new Date(dates.startDate), formatStr, { locale: enGB });
    if (!dates.endDate || dates.startDate === dates.endDate) return formattedStart;
    const formattedEnd = format(new Date(dates.endDate), formatStr, { locale: enGB });
    return `${formattedStart} → ${formattedEnd}`;
};

const DateRangePicker5 = forwardRef((props, forwardedRef) => {
    const {
        hint,
        disabled = false,
        labelAction,
        label,
        name,
        required = false,
        onChange,
        value,
        error,
        placeholder,
        attribute,
    } = props;

    const isInitialMount = useRef(true);
    const [showCalendar, setShowCalendar] = useState(false);

    // Default: today for both start and end (single-day event)
    const initStart = value?.startDate ? new Date(value.startDate) : new Date();
    const initEnd = value?.endDate ? new Date(value.endDate) : new Date(initStart);

    const [state, setState] = useState([{
        startDate: initStart,
        endDate: initEnd,
        key: 'selection',
    }]);

    const [selectedDates, setSelectedDates] = useState({
        startDate: toDateString(initStart),
        endDate: toDateString(initEnd),
    });

    const handleDateChange = (item) => {
        setState([item.selection]);
        const { startDate, endDate } = item.selection;
        setSelectedDates({
            startDate: toDateString(startDate),
            endDate: toDateString(endDate || startDate),
        });
    };

    const handleRangeFocusChange = (focusedRange) => {
        // Delay close to let react-date-range finish its DOM operations
        if (focusedRange[1] === 0 && state[0].endDate !== null) {
            setTimeout(() => setShowCalendar(false), 100);
        }
    };

    useEffect(() => {
        // On initial mount: only sync if editing an existing entry
        if (isInitialMount.current) {
            if (value?.startDate) {
                onChange({ target: { name, value: selectedDates } });
            }
            isInitialMount.current = false;
            return;
        }
        onChange({ target: { name, value: selectedDates } });
    }, [selectedDates]);

    const { formatMessage } = useIntl();
    const field = useField(name);
    return (
        <Field.Root name={name} id={name} error={field.error} hint={hint} required={required}>
            <Field.Label action={labelAction}>{label}</Field.Label>
            <div className="mt-4">
                <Flex alignItems="center" gap={2} width="100%">
                    <Box flex="1">
                        <TextInput
                            type="text"
                            value={formatDateRange(selectedDates)}
                            readOnly={true}
                            onClick={() => setShowCalendar((prev) => !prev)}
                            placeholder="Select a date range..."
                            style={{ width: '100%', cursor: 'pointer' }}
                        />
                    </Box>
                    <Button variant="secondary" onClick={() => setShowCalendar((prev) => !prev)}
                        style={{ whiteSpace: 'nowrap' }}>
                        {showCalendar ? 'Hide Calendar' : 'Show Calendar'}
                    </Button>
                </Flex>
                {showCalendar && (
                    <div className="mt-4">
                        <DateRange
                            editableDateInputs={true}
                            onChange={handleDateChange}
                            onRangeFocusChange={handleRangeFocusChange}
                            moveRangeOnFirstSelection={false}
                            ranges={state}
                            direction='horizontal'
                            months={2}
                            locale={enGB}
                        />
                    </div>
                )}
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
        </Field.Root>
    );
});

export default DateRangePicker5;
