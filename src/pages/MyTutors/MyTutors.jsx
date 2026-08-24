import {
  CalendarDays,
  Edit3,
  LoaderCircle,
  Trash2,
  X,
} from 'lucide-react';
import {
  useCallback,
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

async function getAccessToken(user) {
  const response = await fetch(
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

  const responseData = await response.json();

  if (!response.ok || !responseData.accessToken) {
    throw new Error(
      responseData.message ||
        'Your account could not be verified.'
    );
  }

  return responseData.accessToken;
}

function getTutorFormData(tutor) {
  const availableDays = Array.isArray(
    tutor.availableDays
  )
    ? tutor.availableDays.join(', ')
    : tutor.availableDays || '';

  return {
    name: tutor.name || '',
    image: tutor.image || '',
    subject:
      tutor.subject ||
      tutor.category ||
      tutor.language ||
      '',
    availableDays,
    availableTimeSlot:
      tutor.availableTimeSlot || '',
    hourlyFee: String(
      tutor.hourlyFee ?? tutor.price ?? ''
    ),
    totalSlot: String(
      tutor.totalSlot ??
        tutor.availableSlots ??
        ''
    ),
    sessionStartDate:
      tutor.sessionStartDate || '',
    institutionExperience:
      tutor.institutionExperience ||
      tutor.description ||
      '',
    location: tutor.location || '',
    teachingMode:
      tutor.teachingMode || '',
  };
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not selected';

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

function MyTutors() {
  const { user } = useContext(AuthContext);

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] =
    useState(true);
  const [saving, setSaving] =
    useState(false);
  const [deleting, setDeleting] =
    useState(false);

  const [editingTutor, setEditingTutor] =
    useState(null);
  const [deletingTutor, setDeletingTutor] =
    useState(null);

  const [formData, setFormData] =
    useState(initialFormData);

  const [pageError, setPageError] =
    useState('');
  const [modalError, setModalError] =
    useState('');
  const [successMessage, setSuccessMessage] =
    useState('');

  const inputClassName =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950';

  useEffect(() => {
    document.title = 'My Tutors | MediQueue';
  }, []);

  useEffect(() => {
    if (!editingTutor && !deletingTutor) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [editingTutor, deletingTutor]);

  const loadTutors = useCallback(
    async (signal) => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setPageError('');

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/tutors?sort=latest`,
          { signal }
        );

        const responseData =
          await response.json();

        if (!response.ok) {
          throw new Error(
            responseData.message ||
              'Your tutors could not be loaded.'
          );
        }

        const ownedTutors = (
          responseData.tutors || []
        ).filter(
          (tutor) =>
            tutor.ownerUid === user.uid
        );

        setTutors(ownedTutors);
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }

        setTutors([]);
        setPageError(
          error.message ||
            'Something went wrong while loading your tutors.'
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [user?.uid]
  );

  useEffect(() => {
    const controller =
      new AbortController();

    loadTutors(controller.signal);

    return () => controller.abort();
  }, [loadTutors]);

  const handleOpenEdit = (tutor) => {
    setEditingTutor(tutor);
    setFormData(getTutorFormData(tutor));
    setModalError('');
    setSuccessMessage('');
  };

  const handleCloseEdit = () => {
    if (saving) return;

    setEditingTutor(null);
    setFormData(initialFormData);
    setModalError('');
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setModalError('');
  };

  const handleUpdateTutor = async (event) => {
    event.preventDefault();

    if (!editingTutor || !user) return;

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
      setModalError(
        'Please enter a valid hourly fee.'
      );
      return;
    }

    if (
      !Number.isInteger(totalSlot) ||
      totalSlot < 0
    ) {
      setModalError(
        'Total slots cannot be lower than zero.'
      );
      return;
    }

    setSaving(true);
    setModalError('');

    try {
      const accessToken =
        await getAccessToken(user);

      const updatedInformation = {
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
      };

      const response = await fetch(
        `${API_BASE_URL}/api/tutors/${editingTutor._id}`,
        {
          method: 'PATCH',
          headers: {
            Authorization:
              `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            updatedInformation
          ),
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            'The tutor could not be updated.'
        );
      }

      const updatedTutor =
        responseData.tutor || {
          ...editingTutor,
          ...updatedInformation,
        };

      setTutors((currentTutors) =>
        currentTutors.map((tutor) =>
          tutor._id === editingTutor._id
            ? updatedTutor
            : tutor
        )
      );

      setSuccessMessage(
        responseData.message ||
          'The tutor has been updated successfully.'
      );

      setEditingTutor(null);
      setFormData(initialFormData);
    } catch (error) {
      setModalError(
        error.message ||
          'Something went wrong while updating the tutor.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDelete = (tutor) => {
    setDeletingTutor(tutor);
    setModalError('');
    setSuccessMessage('');
  };

  const handleCloseDelete = () => {
    if (deleting) return;

    setDeletingTutor(null);
    setModalError('');
  };

  const handleDeleteTutor = async () => {
    if (!deletingTutor || !user) return;

    setDeleting(true);
    setModalError('');

    try {
      const accessToken =
        await getAccessToken(user);

      const response = await fetch(
        `${API_BASE_URL}/api/tutors/${deletingTutor._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization:
              `Bearer ${accessToken}`,
          },
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            'The tutor could not be deleted.'
        );
      }

      setTutors((currentTutors) =>
        currentTutors.filter(
          (tutor) =>
            tutor._id !== deletingTutor._id
        )
      );

      setSuccessMessage(
        responseData.message ||
          'The tutor has been deleted successfully.'
      );

      setDeletingTutor(null);
    } catch (error) {
      setModalError(
        error.message ||
          'Something went wrong while deleting the tutor.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            Tutor management
          </p>

          <h1 className="text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            My tutors
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">
            Review, update, or remove the tutor
            profiles you have added.
          </p>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            {successMessage}
          </div>
        )}

        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={34}
              className="animate-spin text-emerald-700 dark:text-emerald-400"
            />

            <p className="text-slate-600 dark:text-slate-300">
              Loading your tutors...
            </p>
          </div>
        )}

        {!loading && pageError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {pageError}
          </div>
        )}

        {!loading &&
          !pageError &&
          tutors.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                No tutors added yet
              </h2>

              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Your added tutor profiles will
                appear here.
              </p>
            </div>
          )}

        {!loading &&
          !pageError &&
          tutors.length > 0 && (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-100 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Tutor
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Subject
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Start date
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Mode
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Fee
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Slots
                      </th>

                      <th className="px-5 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {tutors.map((tutor) => {
                      const subject =
                        tutor.subject ||
                        tutor.category ||
                        tutor.language ||
                        'General Studies';

                      const fee = Number(
                        tutor.hourlyFee ??
                          tutor.price ??
                          0
                      );

                      const slots = Number(
                        tutor.totalSlot ??
                          tutor.availableSlots ??
                          0
                      );

                      return (
                        <tr
                          key={tutor._id}
                          className="text-sm text-slate-600 dark:text-slate-300"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={tutor.image}
                                alt={tutor.name}
                                className="h-12 w-12 rounded-xl object-cover"
                              />

                              <div>
                                <p className="font-bold text-slate-950 dark:text-white">
                                  {tutor.name}
                                </p>

                                <p className="mt-1 max-w-44 truncate text-xs">
                                  {tutor.location ||
                                    'No location'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            {subject}
                          </td>

                          <td className="px-5 py-4">
                            {formatDate(
                              tutor.sessionStartDate
                            )}
                          </td>

                          <td className="px-5 py-4">
                            {tutor.teachingMode ||
                              'Not selected'}
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-950 dark:text-white">
                            ${fee.toFixed(2)}
                          </td>

                          <td className="px-5 py-4">
                            {slots}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenEdit(
                                    tutor
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
                              >
                                <Edit3 size={16} />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenDelete(
                                    tutor
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                              >
                                <Trash2
                                  size={16}
                                />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      </section>

      {editingTutor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Update profile
                </p>

                <h2 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">
                  Edit tutor
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseEdit}
                disabled={saving}
                aria-label="Close edit form"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <form
              onSubmit={handleUpdateTutor}
              className="p-6"
            >
              {modalError && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                  {modalError}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Tutor name

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Photo URL

                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Subject or category

                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  >
                    <option value="">
                      Select a subject
                    </option>

                    {subjects.map(
                      (subject) => (
                        <option
                          key={subject}
                          value={subject}
                        >
                          {subject}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Available days

                  <input
                    type="text"
                    name="availableDays"
                    value={
                      formData.availableDays
                    }
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Available time slot

                  <input
                    type="text"
                    name="availableTimeSlot"
                    value={
                      formData.availableTimeSlot
                    }
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Hourly fee

                  <input
                    type="number"
                    name="hourlyFee"
                    value={formData.hourlyFee}
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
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
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    min="0"
                    step="1"
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Session start date

                  <input
                    type="date"
                    name="sessionStartDate"
                    value={
                      formData.sessionStartDate
                    }
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Location

                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  />
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Teaching mode

                  <select
                    name="teachingMode"
                    value={
                      formData.teachingMode
                    }
                    onChange={
                      handleInputChange
                    }
                    className={inputClassName}
                    required
                  >
                    <option value="">
                      Select a teaching mode
                    </option>

                    {teachingModes.map(
                      (mode) => (
                        <option
                          key={mode}
                          value={mode}
                        >
                          {mode}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:col-span-2">
                  Institution and experience

                  <textarea
                    name="institutionExperience"
                    value={
                      formData.institutionExperience
                    }
                    onChange={
                      handleInputChange
                    }
                    className={`${inputClassName} min-h-32 resize-y`}
                    required
                  />
                </label>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={saving}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-w-36 items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  {saving
                    ? 'Saving...'
                    : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingTutor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                <Trash2 size={22} />
              </div>

              <button
                type="button"
                onClick={handleCloseDelete}
                disabled={deleting}
                aria-label="Close delete confirmation"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X size={21} />
              </button>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">
              Delete tutor?
            </h2>

            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-950 dark:text-white">
                {deletingTutor.name}
              </span>
              ? This action cannot be undone.
            </p>

            {modalError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {modalError}
              </div>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseDelete}
                disabled={deleting}
                className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Keep tutor
              </button>

              <button
                type="button"
                onClick={handleDeleteTutor}
                disabled={deleting}
                className="inline-flex min-w-32 items-center justify-center rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting
                  ? 'Deleting...'
                  : 'Delete tutor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyTutors;