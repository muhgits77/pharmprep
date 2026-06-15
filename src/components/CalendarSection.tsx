import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Plus, X, CalendarDays, GraduationCap, BookOpen, Bell, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format, isSameDay, parseISO } from "date-fns";
import { toast } from "@/hooks/use-toast";

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  event_type: string;
  color: string;
  reminder_enabled?: boolean;
  reminder_time?: string;
  recurrence?: string;
}

const eventTypes = [
  { value: "test", label: "Test Date", icon: GraduationCap, color: "hsl(var(--coral))" },
  { value: "class", label: "Class", icon: BookOpen, color: "hsl(var(--sky))" },
  { value: "study", label: "Study Session", icon: CalendarDays, color: "hsl(var(--primary))" },
  { value: "reminder", label: "Reminder", icon: Bell, color: "hsl(var(--lavender))" },
];

const CalendarSection = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("study");
  const [newDescription, setNewDescription] = useState("");
  const [newReminder, setNewReminder] = useState(false);
  const [newReminderTime, setNewReminderTime] = useState("19:00");
  const [newRecurrence, setNewRecurrence] = useState("none");

  useEffect(() => {
    if (!user) return;
    const fetchEvents = async () => {
      const { data } = await supabase
        .from("calendar_events")
        .select("*")
        .eq("user_id", user.id)
        .order("event_date");
      if (data) setEvents(data);
    };
    fetchEvents();
  }, [user]);

  const eventsForDate = selectedDate
    ? events.filter((e) => isSameDay(parseISO(e.event_date), selectedDate))
    : [];

  const eventDates = events.map((e) => parseISO(e.event_date));

  const handleAdd = async () => {
    if (!user || !selectedDate || !newTitle.trim()) return;
    const typeInfo = eventTypes.find((t) => t.value === newType);
    const { data, error } = await supabase.from("calendar_events").insert({
      user_id: user.id,
      title: newTitle.trim(),
      description: newDescription.trim() || null,
      event_date: format(selectedDate, "yyyy-MM-dd"),
      event_type: newType,
      color: typeInfo?.color || "#2dd4bf",
      reminder_enabled: newReminder,
      reminder_time: newReminderTime,
      recurrence: newRecurrence,
    }).select().single();

    if (error) {
      toast({ title: "Error", description: "Could not save event", variant: "destructive" });
      return;
    }
    if (data) setEvents((prev) => [...prev, data]);
    setNewTitle("");
    setNewDescription("");
    setNewReminder(false);
    setNewRecurrence("none");
    setShowForm(false);
    toast({ title: "Event added! 📅" });
  };

  const handleDelete = async (id: string) => {
    await supabase.from("calendar_events").delete().eq("id", id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast({ title: "Event removed" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" /> Calendar
        </h2>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowForm(!showForm)}
          className="p-2 rounded-xl bg-primary text-primary-foreground"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </motion.button>
      </div>

      <div className="bg-card rounded-2xl shadow-card border border-border p-3">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          modifiers={{ hasEvent: eventDates }}
          modifiersClassNames={{ hasEvent: "bg-primary/20 font-bold" }}
          className="w-full"
        />
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card rounded-2xl shadow-card border border-border p-4 space-y-3"
          >
            <p className="font-display font-bold text-sm text-foreground">
              Add event for {selectedDate ? format(selectedDate, "MMM d, yyyy") : "..."}
            </p>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Event title..."
              className="w-full bg-muted rounded-xl px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="flex gap-2 flex-wrap">
              {eventTypes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setNewType(t.value)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
                    newType === t.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <t.icon className="w-3 h-3" /> {t.label}
                </button>
              ))}
            </div>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Notes (optional)..."
              rows={2}
              className="w-full bg-muted rounded-xl px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            {/* Reminder toggle */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-display font-bold text-foreground">
                <Bell className="w-4 h-4 text-lavender" /> Reminder
              </label>
              <button
                onClick={() => setNewReminder(!newReminder)}
                className={`w-10 h-6 rounded-full transition-colors ${newReminder ? "bg-primary" : "bg-muted"}`}
              >
                <motion.div animate={{ x: newReminder ? 18 : 2 }} className="w-4 h-4 bg-card rounded-full shadow" />
              </button>
            </div>
            {newReminder && (
              <div className="flex gap-2">
                <input type="time" value={newReminderTime} onChange={(e) => setNewReminderTime(e.target.value)}
                  className="flex-1 bg-muted rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary" />
                <select value={newRecurrence} onChange={(e) => setNewRecurrence(e.target.value)}
                  className="flex-1 bg-muted rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary">
                  <option value="none">One-time</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAdd}
              disabled={!newTitle.trim()}
              className="w-full py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm disabled:opacity-50"
            >
              Add Event
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Events for selected date */}
      {selectedDate && (
        <div className="space-y-2">
          <p className="text-sm font-display font-bold text-muted-foreground">
            {format(selectedDate, "EEEE, MMM d")}
          </p>
          {eventsForDate.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No events this day</p>
          ) : (
            eventsForDate.map((event) => {
              const typeInfo = eventTypes.find((t) => t.value === event.event_type);
              const Icon = typeInfo?.icon || CalendarDays;
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 bg-card rounded-xl p-3 border border-border"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: event.color + "22" }}>
                    <Icon className="w-4 h-4" style={{ color: event.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm text-foreground truncate">{event.title}</p>
                    {event.description && (
                      <p className="text-xs text-muted-foreground truncate">{event.description}</p>
                    )}
                  </div>
                  <button onClick={() => handleDelete(event.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarSection;
