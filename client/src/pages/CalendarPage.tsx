import React, { useCallback, useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import { EventClickArg } from '@fullcalendar/core';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { calendarApi, subjectApi } from '../api/services';
import { CalendarEvent, Subject } from '../types';
import { CALENDAR_TYPE_META } from '../utils/constants';
import { formatDateTime, getErrorMessage } from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingSkeleton,
  Modal,
  PageHeader,
  Select,
} from '../components/ui';

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeTypes, setActiveTypes] = useState<string[]>(
    CALENDAR_TYPE_META.map((m) => m.key)
  );
  const [subjectFilter, setSubjectFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setError('');
    try {
      const [evRes, subRes] = await Promise.all([
        calendarApi.events({
          types: activeTypes.join(','),
          subject: subjectFilter || undefined,
        }),
        subjectApi.list(),
      ]);
      setEvents(evRes.data.data.events);
      setSubjects(subRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeTypes, subjectFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleType = (key: string) => {
    setActiveTypes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleEventClick = (arg: EventClickArg) => {
    const found = events.find((e) => e.id === arg.event.id);
    if (found) setSelected(found);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Academic Calendar"
        subtitle="Color-coded monthly, weekly, daily, and agenda views for every academic deadline."
      />

      {/* Legend & Filter Bar */}
      <Card padding="sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {CALENDAR_TYPE_META.map((meta) => {
              const on = activeTypes.includes(meta.key);
              return (
                <button
                  key={meta.key}
                  type="button"
                  onClick={() => toggleType(meta.key)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    on
                      ? 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 shadow-sm'
                      : 'border-transparent bg-slate-100 dark:bg-slate-800/40 text-slate-400 line-through'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: on ? meta.color : '#94a3b8' }}
                  />
                  {meta.label}
                </button>
              );
            })}
          </div>
          <div className="w-full lg:w-60">
            <Select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              placeholder="All Subjects"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <Card padding="md" className="overflow-x-auto">
          <div className="min-w-[640px]">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
              }}
              height="auto"
              events={events}
              eventClick={handleEventClick}
              dayMaxEvents={3}
              nowIndicator
            />
          </div>
        </Card>
      )}

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Event Details'}
        size="sm"
        footer={
          selected && (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => {
                  const link = selected.extendedProps.link;
                  setSelected(null);
                  navigate(link);
                }}
              >
                Open Module
              </Button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge dotColor={selected.color}>
                <span className="capitalize">{selected.extendedProps.kind}</span>
              </Badge>
              {selected.extendedProps.code && <Badge>{selected.extendedProps.code}</Badge>}
              {selected.extendedProps.overdue && (
                <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  Overdue
                </Badge>
              )}
            </div>
            <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
              {formatDateTime(selected.start)}
            </p>
            {selected.extendedProps.subject && (
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Subject:</strong> {selected.extendedProps.subject}
              </p>
            )}
            {selected.extendedProps.venue && (
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Venue:</strong> {selected.extendedProps.venue}
              </p>
            )}
            {selected.extendedProps.status && (
              <p className="text-slate-600 dark:text-slate-300 capitalize">
                <strong>Status:</strong> {selected.extendedProps.status.replace('_', ' ')}
              </p>
            )}
            {selected.extendedProps.syllabusProgress !== undefined && (
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Syllabus Progress:</strong> {selected.extendedProps.syllabusProgress}%
              </p>
            )}
            {selected.extendedProps.description && (
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                {selected.extendedProps.description}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
