import React from 'react';
import { Box, Typography, Paper, Grid, Tooltip, IconButton, Button, Chip } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AddIcon from '@mui/icons-material/Add';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

const Calendar = () => {
    const [currentMonth, setCurrentMonth] = React.useState(new Date());
    const [selectedDate, setSelectedDate] = React.useState(new Date());

    const nextMonth = () => {
        setCurrentMonth(addMonths(currentMonth, 1));
    };

    const prevMonth = () => {
        setCurrentMonth(subMonths(currentMonth, 1));
    };

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Mock events
    const events = [
        { date: new Date(2026, 4, 12), title: 'IG Post: Summer Vibes', type: 'Instagram' },
        { date: new Date(2026, 4, 15), title: 'TikTok: Challenge', type: 'TikTok' },
        { date: new Date(2026, 4, 20), title: 'LinkedIn: Article', type: 'LinkedIn' },
    ];

    const getEventsForDay = (day) => {
        // Simple check (in real app, use better date comparison)
        return events.filter(e => isSameDay(e.date, day));
    };


  return (
    <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={prevMonth}><ChevronLeftIcon /></IconButton>
                <Typography variant="h5" fontWeight="bold" sx={{ mx: 2 }}>{format(currentMonth, 'MMMM yyyy')}</Typography>
                <IconButton onClick={nextMonth}><ChevronRightIcon /></IconButton>
            </Box>
            <Box>
                <Button variant="outlined" sx={{ mr: 1 }}>Filters</Button>
                <Button variant="contained" startIcon={<AddIcon />}>Schedule Post</Button>
            </Box>
        </Box>

        <Paper sx={{ p: 2, borderRadius: 4 }}>
            <Grid container spacing={0} sx={{ borderBottom: '1px solid #ddd', pb: 1, mb: 1 }}>
                {weekDays.map(d => (
                    <Grid item xs={12/7} key={d} textAlign="center">
                        <Typography variant="subtitle2" fontWeight="bold" color="textSecondary">{d}</Typography>
                    </Grid>
                ))}
            </Grid>
            {/* Calendar Grid - simplified for mock */}
             <Grid container spacing={0}>
                {eachDayOfInterval({ start: startDate, end: endDate }).map((d, i) => {
                     const isCurrentMonth = isSameMonth(d, monthStart);
                     const isToday = isSameDay(d, new Date());
                     const dayEvents = getEventsForDay(d);

                     return (
                        <Grid item xs={12/7} key={i} sx={{ 
                            height: 120, 
                            borderRight: '1px solid #eee', 
                            borderBottom: '1px solid #eee', 
                            p: 1,
                            bgcolor: isCurrentMonth ? 'transparent' : 'action.hover'
                        }}>
                             <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" fontWeight={isToday ? 'bold' : 'normal'} color={isToday ? 'primary' : 'textSecondary'}>
                                    {format(d, dateFormat)}
                                </Typography>
                             </Box>
                             <Box sx={{ mt: 1 }}>
                                {dayEvents.map((ev, idx) => (
                                    <Tooltip title={ev.title} key={idx}>
                                        <Chip 
                                            label={ev.type} 
                                            size="small" 
                                            sx={{ 
                                                width: '100%', 
                                                mb: 0.5, 
                                                fontSize: '0.65rem', 
                                                height: 20, 
                                                bgcolor: ev.type === 'Instagram' ? '#E1306C' : ev.type === 'LinkedIn' ? '#0077b5' : '#000000',
                                                color: 'white'
                                            }} 
                                        />
                                    </Tooltip>
                                ))}
                             </Box>
                        </Grid>
                     );
                })}
            </Grid>
        </Paper>
    </Box>
  );
};

export default Calendar;
