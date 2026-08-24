import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Monitor,
  Star,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router';

function formatSessionDate(dateValue) {
  if (!dateValue) return 'Flexible start';

  const date = new Date(
    `${dateValue}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function TutorCard({ tutor }) {
  const subject =
    tutor.subject ||
    tutor.category ||
    tutor.language ||
    'General Studies';

  const hourlyFee = Number(
    tutor.hourlyFee ?? tutor.price ?? 0
  );

  const availableSlots = Number(
    tutor.totalSlot ??
      tutor.availableSlots ??
      0
  );

  const review = Number(
    tutor.review ?? 0
  );

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="relative h-64 overflow-hidden bg-slate-200 dark:bg-slate-800">
        <img
          src={tutor.image}
          alt={tutor.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm backdrop-blur dark:bg-slate-950/90 dark:text-emerald-300">
          {subject}
        </div>

        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          <Star
            size={14}
            className="fill-amber-400 text-amber-400"
          />
          {review > 0
            ? review.toFixed(1)
            : 'New'}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">
            {tutor.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <MapPin size={16} />
            <span>
              {tutor.location ||
                'Location available on request'}
            </span>
          </div>
        </div>

        <div className="grid gap-3 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-3">
            <Monitor
              size={17}
              className="shrink-0 text-emerald-700 dark:text-emerald-400"
            />
            <span>
              {tutor.teachingMode ||
                'Flexible teaching mode'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays
              size={17}
              className="shrink-0 text-emerald-700 dark:text-emerald-400"
            />
            <span>
              {formatSessionDate(
                tutor.sessionStartDate
              )}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Clock3
              size={17}
              className="shrink-0 text-emerald-700 dark:text-emerald-400"
            />
            <span>
              {tutor.availableTimeSlot ||
                'Time arranged with tutor'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <UsersRound
              size={17}
              className="shrink-0 text-emerald-700 dark:text-emerald-400"
            />
            <span>
              {availableSlots}{' '}
              {availableSlots === 1
                ? 'slot'
                : 'slots'}{' '}
              available
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Hourly fee
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">
              ${hourlyFee.toFixed(2)}
            </p>
          </div>

          <Link
            to={`/tutors/${tutor._id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            View details
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default TutorCard;