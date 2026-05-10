import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, CalendarClock, Armchair, CheckCircle2, X, MapPin, Info, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import useSlotStore from '@/store/slotStore';
import { toast } from 'sonner';

const SlotBooking = () => {
  const { slots, fetchSlots, myBooking, fetchMyBooking, bookSlot, cancelBooking, isLoading } = useSlotStore();

  useEffect(() => {
    fetchSlots();
    fetchMyBooking();
  }, [fetchSlots, fetchMyBooking]);

  // Aggregate occupancy from slots
  const { totalSeats, occupiedSeats, occupancyPercent } = useMemo(() => {
    const total = slots.reduce((acc, s) => acc + (s.total || s.capacity || 0), 0);
    const occupied = slots.reduce((acc, s) => acc + (s.booked || s.occupied || 0), 0);
    return {
      totalSeats: total,
      occupiedSeats: occupied,
      occupancyPercent: total ? Math.round((occupied / total) * 100) : 0,
    };
  }, [slots]);

  const barColor = occupancyPercent < 50 ? 'bg-success' : occupancyPercent < 80 ? 'bg-warning' : 'bg-destructive';

  const handleBook = async (slot) => {
    try {
      await bookSlot(slot._id || slot.id);
      toast.success(`Slot booked: ${slot.time || slot.timeSlot}`);
      fetchSlots();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to book'); }
  };

  const handleCancel = async () => {
    try {
      await cancelBooking(myBooking?.slotId || myBooking?._id || myBooking?.id);
      toast.info('Booking cancelled');
      fetchSlots();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="min-h-screen px-4 pb-12 pt-24">
      <div className="container mx-auto max-w-4xl">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-2 text-3xl font-bold">
          <span className="gradient-text">Library Slot Booking</span>
        </motion.h1>
        <p className="mb-2 text-sm leading-relaxed text-muted-foreground">
          Reserve a seat — each slot is 1 hour long.
        </p>

        <div className="mb-6 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 rounded-full bg-info/10 px-3 py-1 text-info">
            <Info className="h-3 w-3" /> Today and tomorrow's slots only
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-muted/30 px-3 py-1">
            <MapPin className="h-3 w-3" /> Param Block, Graphic Era Deemed to be University, Dehradun
          </span>
        </div>

        {totalSeats > 0 && (
          <div className="glass-card glow mb-6 p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Current Occupancy</h2>
                <p className="text-sm text-muted-foreground">{occupiedSeats}/{totalSeats} seats occupied</p>
              </div>
            </div>
            <div className="mb-2 h-3 overflow-hidden rounded-full bg-muted/50">
              <motion.div initial={{ width: 0 }} animate={{ width: `${occupancyPercent}%` }} transition={{ duration: 1 }} className={`h-full rounded-full ${barColor}`} />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{Math.max(0, totalSeats - occupiedSeats)} seats available</span>
              <span>{occupancyPercent}% occupied</span>
            </div>
          </div>
        )}

        {myBooking && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="gradient-border glow mb-6 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Current Booking</h3>
                  <p className="text-sm text-muted-foreground">{myBooking.time || myBooking.timeSlot}</p>
                  <p className="text-xs text-muted-foreground">{myBooking.seat ? `Seat: ${myBooking.seat} • ` : ''}{myBooking.date}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleCancel} className="text-destructive hover:bg-destructive/10">
                <X className="mr-1 h-4 w-4" />Cancel
              </Button>
            </div>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="space-y-3">
            {slots.map((slot, i) => {
              const id = slot._id || slot.id;
              const total = slot.total || slot.capacity || 0;
              const booked = slot.booked || slot.occupied || 0;
              const seatsLeft = total - booked;
              const slotPercent = total ? Math.round((booked / total) * 100) : 0;
              const isFull = seatsLeft <= 0;
              const myId = myBooking?.slotId || myBooking?._id || myBooking?.id;
              const isBooked = myId === id;

              return (
                <motion.div key={id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="glass-card flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <CalendarClock className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{slot.time || slot.timeSlot}</p>
                    {slot.date && <p className="text-xs text-muted-foreground">{slot.date}</p>}
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted/50">
                      <div className={`h-full rounded-full ${slotPercent > 80 ? 'bg-destructive' : slotPercent > 50 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${slotPercent}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Armchair className="h-4 w-4" /><span>{seatsLeft} left</span>
                  </div>
                  <Button size="sm" onClick={() => handleBook(slot)} disabled={isFull || !!myBooking} className="bg-primary text-primary-foreground disabled:opacity-50">
                    {isBooked ? 'Booked' : isFull ? 'Full' : 'Book'}
                  </Button>
                </motion.div>
              );
            })}
            {slots.length === 0 && <p className="text-center text-sm text-muted-foreground">No slots available</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default SlotBooking;
