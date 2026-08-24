import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mail,
  Phone,
  TicketCheck,
  User,
  X,
  XCircle,
} from 'lucide-react';
import {
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Link } from 'react-router';
import API_BASE_URL from '../../config/api';
import AuthContext from '../../contexts/AuthContext';

const formatDate = (dateValue) => {
  if (!dateValue) {
    return 'Not provided';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Not provided';
  }

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const getStatusClasses = (status) => {
  if (status === 'cancelled') {
    return 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300';
  }

  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300';
};

const MyBookedSessions = () => {
  const { user } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] =
    useState(false);
  const [selectedBooking, setSelectedBooking] =
    useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getAccessToken = useCallback(async () => {
    if (!user) {
      throw new Error(
        'Please sign in to view your booked sessions.'
      );
    }

    const tokenResponse = await fetch(
      `${API_BASE_URL}/api/auth/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uid: user.uid,
          email: user.email,
        }),
      }
    );

    const tokenData = await tokenResponse.json();

    if (
      !tokenResponse.ok ||
      !tokenData.accessToken
    ) {
      throw new Error(
        tokenData.message ||
          'Your session could not be confirmed.'
      );
    }

    return tokenData.accessToken;
  }, [user]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const accessToken = await getAccessToken();

      const response = await fetch(
        `${API_BASE_URL}/api/bookings`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            'Your booked sessions could not be loaded.'
        );
      }

      setBookings(data.bookings || []);
    } catch (requestError) {
      setError(
        requestError.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [getAccessToken]);

  useEffect(() => {
    document.title =
      'My Booked Sessions | MediQueue';

    loadBookings();
  }, [loadBookings]);

  const openCancelModal = (booking) => {
    setSelectedBooking(booking);
    setError('');
    setSuccess('');
  };

  const closeCancelModal = () => {
    if (canceling) return;

    setSelectedBooking(null);
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    setCanceling(true);
    setError('');
    setSuccess('');

    try {
      const accessToken = await getAccessToken();

      const response = await fetch(
        `${API_BASE_URL}/api/bookings/${selectedBooking._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            'The booked session could not be cancelled.'
        );
      }

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking._id === selectedBooking._id
            ? {
                ...booking,
                status: 'cancelled',
                cancelledAt:
                  data.booking?.cancelledAt ||
                  new Date().toISOString(),
              }
            : booking
        )
      );

      setSuccess(
        data.message ||
          'Your booked session has been cancelled.'
      );

      setSelectedBooking(null);
    } catch (requestError) {
      setError(
        requestError.message ||
          'Something went wrong. Please try again.'
      );

      setSelectedBooking(null);
    } finally {
      setCanceling(false);
    }
  };

  const activeBookings = bookings.filter(
    (booking) => booking.status === 'booked'
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === 'cancelled'
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-emerald-600" />

          <p className="mt-4 font-medium text-slate-600 dark:text-slate-300">
            Loading your sessions...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <BookOpen size={17} />
              Your learning schedule
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              My booked sessions
            </h1>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Review your upcoming lessons and manage
              your session reservations.
            </p>
          </div>

          <Link
            to="/tutors"
            className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <BookOpen size={18} />
            Find another tutor
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Total sessions
            </p>

            <p className="mt-3 text-4xl font-bold text-slate-900 dark:text-white">
              {bookings.length}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Active sessions
            </p>

            <p className="mt-3 text-4xl font-bold text-emerald-600 dark:text-emerald-400">
              {activeBookings}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Cancelled sessions
            </p>

            <p className="mt-3 text-4xl font-bold text-rose-600 dark:text-rose-400">
              {cancelledBookings}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-8 flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300"
          >
            <div className="flex items-start gap-3">
              <XCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Close error message"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-8 flex items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0"
              />

              <span>{success}</span>
            </div>

            <button
              type="button"
              onClick={() => setSuccess('')}
              aria-label="Close success message"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {bookings.length === 0 ? (
          <section className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CalendarDays size={34} />
            </div>

            <h2 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">
              No sessions booked yet
            </h2>

            <p className="mx-auto mt-3 max-w-lg leading-7 text-slate-600 dark:text-slate-300">
              Explore available tutors and reserve a
              session that works with your schedule.
            </p>

            <Link
              to="/tutors"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              Browse tutors
            </Link>
          </section>
        ) : (
          <section className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px]">
                <thead className="bg-slate-100 dark:bg-slate-950">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Tutor
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Student
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Contact
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Session
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Token
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-5">
                        <div className="flex min-w-52 items-center gap-4">
                          <img
                            src={booking.tutorImage}
                            alt={booking.tutorName}
                            className="h-14 w-14 rounded-2xl object-cover"
                          />

                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {booking.tutorName}
                            </p>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                              {booking.subject ||
                                booking.language ||
                                'General learning'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                          <User
                            size={17}
                            className="text-slate-400"
                          />

                          {booking.studentName ||
                            'Student'}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <Mail
                              size={16}
                              className="text-slate-400"
                            />

                            {booking.email}
                          </div>

                          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <Phone
                              size={16}
                              className="text-slate-400"
                            />

                            {booking.phone ||
                              'Not provided'}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                            <CalendarDays
                              size={16}
                              className="text-slate-400"
                            />

                            {formatDate(
                              booking.sessionStartDate
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <Clock3 size={16} />

                            Booked{' '}
                            {formatDate(
                              booking.bookedAt
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          <TicketCheck size={16} />

                          {booking.sessionToken ||
                            'Previous booking'}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusClasses(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        {booking.status ===
                        'booked' ? (
                          <button
                            type="button"
                            onClick={() =>
                              openCancelModal(
                                booking
                              )
                            }
                            className="rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white dark:border-rose-900 dark:text-rose-400"
                          >
                            Cancel
                          </button>
                        ) : (
                          <span className="text-sm font-medium text-slate-400">
                            Cancelled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-session-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                <XCircle size={28} />
              </div>

              <button
                type="button"
                onClick={closeCancelModal}
                disabled={canceling}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Close confirmation"
              >
                <X size={21} />
              </button>
            </div>

            <h2
              id="cancel-session-title"
              className="mt-6 text-2xl font-bold text-slate-900 dark:text-white"
            >
              Cancel this session?
            </h2>

            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
              Your booking with{' '}
              <strong>
                {selectedBooking.tutorName}
              </strong>{' '}
              will be cancelled and the session slot
              will become available again.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={canceling}
                className="rounded-full border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Keep session
              </button>

              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={canceling}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-400"
              >
                {canceling ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />
                    Cancelling...
                  </>
                ) : (
                  'Confirm cancellation'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyBookedSessions;