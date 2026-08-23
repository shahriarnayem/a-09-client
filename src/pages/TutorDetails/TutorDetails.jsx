import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  GraduationCap,
  Languages,
  LoaderCircle,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  User,
  Users,
} from 'lucide-react';
import {
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link, useParams } from 'react-router';
import API_BASE_URL from '../../config/api';
import AuthContext from '../../contexts/AuthContext';

const initialFormData = {
  studentName: '',
  phone: '',
};

const formatSessionDate = (dateValue) => {
  if (!dateValue) {
    return 'Available now';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Available now';
  }

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

const TutorDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [tutor, setTutor] = useState(null);
  const [formData, setFormData] = useState(
    initialFormData
  );
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [pageError, setPageError] = useState('');
  const [bookingError, setBookingError] =
    useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setFormData((currentData) => ({
      ...currentData,
      studentName:
        currentData.studentName ||
        user?.displayName ||
        '',
    }));
  }, [user]);

  useEffect(() => {
    let active = true;

    const loadTutor = async () => {
      setLoading(true);
      setPageError('');

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/tutors/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.tutor) {
          throw new Error(
            data.message ||
              'The tutor profile could not be found.'
          );
        }

        if (!active) return;

        setTutor(data.tutor);
        document.title = `${data.tutor.name} | MediQueue`;
      } catch (requestError) {
        if (!active) return;

        setPageError(
          requestError.message ||
            'The tutor information could not be loaded.'
        );

        document.title =
          'Tutor Details | MediQueue';
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadTutor();

    return () => {
      active = false;
    };
  }, [id]);

  const totalSlots = Number(
    tutor?.totalSlot ??
      tutor?.availableSlots ??
      0
  );

  const sessionStartDate =
    tutor?.sessionStartDate || '';

  const bookingIsNotOpen = useMemo(() => {
    if (!sessionStartDate) {
      return false;
    }

    const startDate = new Date(
      `${sessionStartDate}T00:00:00`
    );

    if (Number.isNaN(startDate.getTime())) {
      return false;
    }

    return Date.now() < startDate.getTime();
  }, [sessionStartDate]);

  const subject =
    tutor?.subject ||
    tutor?.category ||
    tutor?.language ||
    'General learning';

  const hourlyFee = Number(
    tutor?.hourlyFee ?? tutor?.price ?? 0
  );

  const availableDays = Array.isArray(
    tutor?.availableDays
  )
    ? tutor.availableDays.join(', ')
    : tutor?.availableDays ||
      'Flexible schedule';

  const availableTime =
    tutor?.availableTimeSlot ||
    tutor?.availableTime ||
    'Time arranged after confirmation';

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setBookingError('');
    setSuccess('');
  };

  const handleBooking = async (event) => {
    event.preventDefault();

    setBookingError('');
    setSuccess('');

    if (!user) {
      setBookingError(
        'Please sign in before booking a session.'
      );
      return;
    }

    if (!formData.studentName.trim()) {
      setBookingError(
        'Please enter the student name.'
      );
      return;
    }

    if (!formData.phone.trim()) {
      setBookingError(
        'Please enter a phone number.'
      );
      return;
    }

    if (totalSlots <= 0) {
      setBookingError('No available slots left.');
      return;
    }

    if (bookingIsNotOpen) {
      setBookingError(
        'Booking is not available yet for this tutor'
      );
      return;
    }

    setBooking(true);

    try {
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

      const tokenData =
        await tokenResponse.json();

      if (
        !tokenResponse.ok ||
        !tokenData.accessToken
      ) {
        throw new Error(
          tokenData.message ||
            'Your session could not be confirmed.'
        );
      }

      const bookingResponse = await fetch(
        `${API_BASE_URL}/api/bookings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenData.accessToken}`,
          },
          body: JSON.stringify({
            tutorId: tutor._id,
            studentName:
              formData.studentName.trim(),
            phone: formData.phone.trim(),
          }),
        }
      );

      const bookingData =
        await bookingResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(
          bookingData.message ||
            'Your session could not be booked.'
        );
      }

      if (bookingData.tutor) {
        setTutor(bookingData.tutor);
      } else {
        setTutor((currentTutor) => {
          const slotField =
            currentTutor.totalSlot !== undefined
              ? 'totalSlot'
              : 'availableSlots';

          return {
            ...currentTutor,
            [slotField]: Math.max(
              0,
              Number(currentTutor[slotField]) - 1
            ),
          };
        });
      }

      setSuccess(
        bookingData.message ||
          'Your session has been booked successfully.'
      );

      setFormData((currentData) => ({
        ...currentData,
        phone: '',
      }));
    } catch (requestError) {
      setBookingError(
        requestError.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-emerald-600" />

          <p className="mt-4 font-medium text-slate-600 dark:text-slate-300">
            Loading tutor information...
          </p>
        </div>
      </main>
    );
  }

  if (pageError || !tutor) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm dark:border-rose-900/50 dark:bg-slate-900">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Tutor not found
          </h1>

          <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
            {pageError}
          </p>

          <Link
            to="/tutors"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <ArrowLeft size={18} />
            Browse tutors
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/tutors"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Back to tutors
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="relative h-72 overflow-hidden sm:h-96">
              <img
                src={tutor.image}
                alt={tutor.name}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-slate-800">
                    <Languages size={16} />
                    {subject}
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950">
                    <Star
                      size={16}
                      fill="currentColor"
                    />
                    {Number(tutor.review || 0).toFixed(
                      1
                    )}
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-bold text-white sm:text-5xl">
                  {tutor.name}
                </h1>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">
                  <CalendarDays className="text-emerald-600 dark:text-emerald-400" />

                  <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    Available days
                  </p>

                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {availableDays}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">
                  <Clock3 className="text-emerald-600 dark:text-emerald-400" />

                  <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    Available time
                  </p>

                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {availableTime}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">
                  <DollarSign className="text-emerald-600 dark:text-emerald-400" />

                  <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    Hourly fee
                  </p>

                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    ${hourlyFee}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">
                  <Users className="text-emerald-600 dark:text-emerald-400" />

                  <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    Available slots
                  </p>

                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {totalSlots}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  About this tutor
                </h2>

                <p className="mt-4 leading-8 text-slate-600 dark:text-slate-300">
                  {tutor.description ||
                    tutor.institutionExperience ||
                    'Friendly and supportive lessons designed around each learner’s goals.'}
                </p>
              </div>

              <div className="mt-8 grid gap-5 border-t border-slate-200 pt-8 sm:grid-cols-2 dark:border-slate-800">
                <div className="flex items-start gap-4">
                  <GraduationCap className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400" />

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Institution and experience
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {tutor.institutionExperience ||
                        tutor.institution ||
                        'Experienced learning support'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MapPin className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400" />

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Location
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {tutor.location ||
                        tutor.teachingMode ||
                        'Online sessions available'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside>
            <form
              onSubmit={handleBooking}
              className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                <BookOpen size={27} />
              </div>

              <h2 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">
                Book a session
              </h2>

              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
                Complete your information to reserve a
                learning session.
              </p>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />

                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Session starts
                    </p>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {formatSessionDate(
                        sessionStartDate
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {bookingError && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300"
                >
                  {bookingError}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300"
                >
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0"
                  />

                  {success}
                </div>
              )}

              <div className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="studentName"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Student name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="studentName"
                      name="studentName"
                      type="text"
                      required
                      value={formData.studentName}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Phone number
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tutorId"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Tutor ID
                  </label>

                  <input
                    id="tutorId"
                    type="text"
                    readOnly
                    value={tutor._id}
                    className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tutorName"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Tutor name
                  </label>

                  <input
                    id="tutorName"
                    type="text"
                    readOnly
                    value={tutor.name}
                    className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studentEmail"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Student email
                  </label>

                  <input
                    id="studentEmail"
                    type="email"
                    readOnly
                    value={user?.email || ''}
                    className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={
                  booking ||
                  totalSlots <= 0 ||
                  bookingIsNotOpen
                }
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-4 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-700"
              >
                {booking ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                    Booking session...
                  </>
                ) : totalSlots <= 0 ? (
                  'No available slots left.'
                ) : bookingIsNotOpen ? (
                  'Booking is not available yet'
                ) : (
                  'Confirm booking'
                )}
              </button>

              {totalSlots <= 0 && (
                <p className="mt-4 text-center text-sm font-medium text-rose-600 dark:text-rose-400">
                  This session is fully booked. You
                  can’t join at the moment.
                </p>
              )}

              {bookingIsNotOpen &&
                totalSlots > 0 && (
                  <p className="mt-4 text-center text-sm font-medium text-amber-600 dark:text-amber-400">
                    Booking is not available yet for
                    this tutor
                  </p>
                )}
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default TutorDetails;