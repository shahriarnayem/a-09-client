import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Image,
  MapPin,
  School,
  UserRound,
} from 'lucide-react';
import {
  useContext,
  useEffect,
  useState,
} from 'react';
import API_BASE_URL from '../../config/api';
import AuthContext from '../../contexts/AuthContext';

const subjects = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Computer Science',
];

const teachingModes = [
  'Online',
  'Offline',
  'Both',
];

const initialFormData = {
  name: '',
  image: '',
  subject: '',
  availableDays: '',
  availableTimeSlot: '',
  hourlyFee: '',
  totalSlot: '',
  sessionStartDate: '',
  institutionExperience: '',
  location: '',
  teachingMode: '',
};

function getLocalDate() {
  const currentDate = new Date();
  const timezoneOffset =
    currentDate.getTimezoneOffset() * 60000;

  return new Date(
    currentDate.getTime() - timezoneOffset
  )
    .toISOString()
    .split('T')[0];
}

function AddTutor() {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] =
    useState(initialFormData);
  const [submitting, setSubmitting] =
    useState(false);
  const [errorMessage, setErrorMessage] =
    useState('');
  const [successMessage, setSuccessMessage] =
    useState('');

  const today = getLocalDate();

  useEffect(() => {
    document.title = 'Add Tutor | MediQueue';
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!user?.uid || !user?.email) {
      setErrorMessage(
        'Please log in before adding a tutor.'
      );
      return;
    }

    const hourlyFee = Number(
      formData.hourlyFee
    );
    const totalSlot = Number(
      formData.totalSlot
    );

    if (
      !Number.isFinite(hourlyFee) ||
      hourlyFee <= 0
    ) {
      setErrorMessage(
        'Please enter a valid hourly fee.'
      );
      return;
    }

    if (
      !Number.isInteger(totalSlot) ||
      totalSlot < 1
    ) {
      setErrorMessage(
        'Please enter at least one available slot.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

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
            'Your account could not be verified.'
        );
      }

      const tutorInformation = {
        name: formData.name.trim(),
        image: formData.image.trim(),

        subject: formData.subject,
        category: formData.subject,
        language: formData.subject,

        availableDays:
          formData.availableDays.trim(),
        availableTimeSlot:
          formData.availableTimeSlot.trim(),

        hourlyFee,
        price: hourlyFee,

        totalSlot,
        availableSlots: totalSlot,

        sessionStartDate:
          formData.sessionStartDate,

        institutionExperience:
          formData.institutionExperience.trim(),
        description:
          formData.institutionExperience.trim(),

        location: formData.location.trim(),
        teachingMode: formData.teachingMode,
        review: 0,
      };

      const response = await fetch(
        `${API_BASE_URL}/api/tutors`,
        {
          method: 'POST',
          headers: {
            Authorization:
              `Bearer ${tokenData.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            tutorInformation
          ),
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            'The tutor could not be added.'
        );
      }

      setSuccessMessage(
        responseData.message ||
          'The tutor has been added successfully.'
      );

      setFormData(initialFormData);
    } catch (error) {
      setErrorMessage(
        error.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClassName =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950';

  return (
    <main className="bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            Share your expertise
          </p>

          <h1 className="text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            Add a tutor profile
          </h1>

          <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
            Complete the information below so
            learners can find the right guidance
            for their goals.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
        >
          {errorMessage && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2
                className="mt-0.5 shrink-0"
                size={18}
              />

              <span>{successMessage}</span>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <UserRound size={17} />
                Tutor name
              </span>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="Avery Morgan"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <Image size={17} />
                Photo URL
              </span>

              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="https://example.com/photo.jpg"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Subject or category

              <select
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className={inputClassName}
                required
              >
                <option value="">
                  Select a subject
                </option>

                {subjects.map((subject) => (
                  <option
                    key={subject}
                    value={subject}
                  >
                    {subject}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                Available days
              </span>

              <input
                type="text"
                name="availableDays"
                value={formData.availableDays}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="Sunday, Tuesday, Thursday"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <Clock3 size={17} />
                Available time slot
              </span>

              <input
                type="text"
                name="availableTimeSlot"
                value={
                  formData.availableTimeSlot
                }
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="6:00 PM – 8:00 PM"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <DollarSign size={17} />
                Hourly fee
              </span>

              <input
                type="number"
                name="hourlyFee"
                value={formData.hourlyFee}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="35"
                min="1"
                step="0.01"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Total slots

              <input
                type="number"
                name="totalSlot"
                value={formData.totalSlot}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="8"
                min="1"
                step="1"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                Session start date
              </span>

              <input
                type="date"
                name="sessionStartDate"
                value={
                  formData.sessionStartDate
                }
                onChange={handleInputChange}
                className={inputClassName}
                min={today}
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                Location
              </span>

              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className={inputClassName}
                placeholder="Dhanmondi, Dhaka"
                required
              />
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Teaching mode

              <select
                name="teachingMode"
                value={formData.teachingMode}
                onChange={handleInputChange}
                className={inputClassName}
                required
              >
                <option value="">
                  Select a teaching mode
                </option>

                {teachingModes.map((mode) => (
                  <option
                    key={mode}
                    value={mode}
                  >
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:col-span-2">
              <span className="flex items-center gap-2">
                <School size={17} />
                Institution and experience
              </span>

              <textarea
                name="institutionExperience"
                value={
                  formData.institutionExperience
                }
                onChange={handleInputChange}
                className={`${inputClassName} min-h-36 resize-y`}
                placeholder="Share the tutor's institution, qualifications, and teaching experience."
                required
              />
            </label>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-40 items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {submitting
                ? 'Adding tutor...'
                : 'Add tutor'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default AddTutor;