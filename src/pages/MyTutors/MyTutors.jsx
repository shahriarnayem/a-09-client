import {
  AlertTriangle,
  BookOpen,
  Clock,
  DollarSign,
  Languages,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Link } from 'react-router';
import AuthContext from '../../contexts/AuthContext';
import API_BASE_URL from '../../config/api';

const initialEditForm = {
  name: '',
  image: '',
  language: '',
  price: '',
  review: '',
  availableSlots: '',
  description: '',
};

const requestAccessToken = async (user) => {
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

  const data = await response.json();

  if (!response.ok || !data.accessToken) {
    throw new Error(
      data.message ||
        'Your session could not be confirmed.'
    );
  }

  return data.accessToken;
};

const MyTutorsSkeleton = () => (
  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="aspect-[4/3] animate-pulse bg-slate-200 dark:bg-slate-800" />

        <div className="space-y-4 p-6">
          <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-11 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    ))}
  </div>
);

const MyTutors = () => {
  const { user } = useContext(AuthContext);

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');

  const [editingTutor, setEditingTutor] =
    useState(null);
  const [editForm, setEditForm] =
    useState(initialEditForm);
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingTutor, setDeletingTutor] =
    useState(null);
  const [deleteError, setDeleteError] =
    useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.title = 'My Tutors | MediQueue';
  }, []);

  const loadMyTutors = useCallback(async () => {
    if (!user?.uid) {
      return;
    }

    setLoading(true);
    setPageError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/tutors?sort=latest`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            'Your tutors could not be loaded.'
        );
      }

      const allTutors = Array.isArray(data.tutors)
        ? data.tutors
        : [];

      setTutors(
        allTutors.filter(
          (tutor) => tutor.ownerUid === user.uid
        )
      );
    } catch (error) {
      setPageError(
        error.message ||
          'Your tutors could not be loaded.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyTutors();
  }, [loadMyTutors]);

  useEffect(() => {
    const modalIsOpen =
      editingTutor || deletingTutor;

    if (!modalIsOpen) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    const handleEscape = (event) => {
      if (event.key !== 'Escape') {
        return;
      }

      if (!saving) {
        setEditingTutor(null);
      }

      if (!deleting) {
        setDeletingTutor(null);
      }
    };

    window.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [
    editingTutor,
    deletingTutor,
    saving,
    deleting,
  ]);

  const openEditModal = (tutor) => {
    setNotice('');
    setEditError('');
    setEditingTutor(tutor);

    setEditForm({
      name: tutor.name || '',
      image: tutor.image || '',
      language: tutor.language || '',
      price: String(tutor.price ?? ''),
      review: String(tutor.review ?? ''),
      availableSlots: String(
        tutor.availableSlots ?? ''
      ),
      description: tutor.description || '',
    });
  };

  const closeEditModal = () => {
    if (saving) {
      return;
    }

    setEditingTutor(null);
    setEditForm(initialEditForm);
    setEditError('');
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

    setEditError('');
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingTutor || !user) {
      return;
    }

    const price = Number(editForm.price);
    const review = Number(editForm.review);
    const availableSlots = Number(
      editForm.availableSlots
    );

    if (!Number.isFinite(price) || price <= 0) {
      setEditError(
        'Please enter a valid session price.'
      );
      return;
    }

    if (
      !Number.isFinite(review) ||
      review < 0 ||
      review > 5
    ) {
      setEditError(
        'The rating must be between 0 and 5.'
      );
      return;
    }

    if (
      !Number.isInteger(availableSlots) ||
      availableSlots < 0
    ) {
      setEditError(
        'Available sessions must be a whole number.'
      );
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const accessToken =
        await requestAccessToken(user);

      const response = await fetch(
        `${API_BASE_URL}/api/tutors/${editingTutor._id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            name: editForm.name.trim(),
            image: editForm.image.trim(),
            language: editForm.language.trim(),
            price,
            review,
            availableSlots,
            description:
              editForm.description.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            'The tutor could not be updated.'
        );
      }

      setTutors((currentTutors) =>
        currentTutors.map((tutor) =>
          tutor._id === editingTutor._id
            ? data.tutor
            : tutor
        )
      );

      setNotice(
        `${data.tutor.name} has been updated successfully.`
      );

      setEditingTutor(null);
      setEditForm(initialEditForm);
    } catch (error) {
      setEditError(
        error.message ||
          'The tutor could not be updated.'
      );
    } finally {
      setSaving(false);
    }
  };

  const openDeleteModal = (tutor) => {
    setNotice('');
    setDeleteError('');
    setDeletingTutor(tutor);
  };

  const closeDeleteModal = () => {
    if (deleting) {
      return;
    }

    setDeletingTutor(null);
    setDeleteError('');
  };

  const handleDelete = async () => {
    if (!deletingTutor || !user) {
      return;
    }

    setDeleting(true);
    setDeleteError('');

    try {
      const accessToken =
        await requestAccessToken(user);

      const response = await fetch(
        `${API_BASE_URL}/api/tutors/${deletingTutor._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            'The tutor could not be deleted.'
        );
      }

      setTutors((currentTutors) =>
        currentTutors.filter(
          (tutor) =>
            tutor._id !== deletingTutor._id
        )
      );

      setNotice(
        `${deletingTutor.name} has been deleted.`
      );

      setDeletingTutor(null);
    } catch (error) {
      setDeleteError(
        error.message ||
          'The tutor could not be deleted.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-slate-200 pb-10 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <BookOpen size={17} />
              Your tutor collection
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Manage your tutors
            </h1>

            <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
              Keep profiles current, update
              availability, or remove tutors you no
              longer need.
            </p>
          </div>

          <Link
            to="/add-tutor"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus size={19} />
            Add tutor
          </Link>
        </div>

        {notice && (
          <div
            role="status"
            className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300"
          >
            {notice}
          </div>
        )}

        <section className="pt-10">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Your profiles
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                Added tutors
              </h2>
            </div>

            {!loading && !pageError && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {tutors.length}{' '}
                {tutors.length === 1
                  ? 'tutor'
                  : 'tutors'}
              </p>
            )}
          </div>

          {loading && <MyTutorsSkeleton />}

          {!loading && pageError && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-14 text-center dark:border-rose-900/50 dark:bg-rose-950/20">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                We could not load your tutors
              </h3>

              <p className="mt-3 text-slate-600 dark:text-slate-300">
                {pageError}
              </p>

              <button
                type="button"
                onClick={loadMyTutors}
                className="mt-6 rounded-full bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950"
              >
                Try again
              </button>
            </div>
          )}

          {!loading &&
            !pageError &&
            tutors.length === 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <BookOpen size={28} />
                </span>

                <h3 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
                  No tutors added yet
                </h3>

                <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">
                  Add your first tutor and start
                  building your collection.
                </p>

                <Link
                  to="/add-tutor"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Plus size={18} />
                  Add your first tutor
                </Link>
              </div>
            )}

          {!loading &&
            !pageError &&
            tutors.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {tutors.map((tutor) => (
                  <article
                    key={tutor._id}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={tutor.image}
                        alt={tutor.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                            {tutor.name}
                          </h3>

                          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <Languages size={16} />
                            {tutor.language}
                          </p>
                        </div>

                        <p className="flex items-center font-bold text-emerald-600 dark:text-emerald-400">
                          <DollarSign size={18} />
                          {tutor.price}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                          <Star
                            size={15}
                            className="fill-amber-400 text-amber-400"
                          />
                          {Number(
                            tutor.review
                          ).toFixed(1)}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                          <Clock size={15} />
                          {tutor.availableSlots}{' '}
                          sessions
                        </span>
                      </div>

                      <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {tutor.description}
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            openEditModal(tutor)
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Pencil size={17} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openDeleteModal(tutor)
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 size={17} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
        </section>
      </div>

      {editingTutor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Edit tutor
                  </h2>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Update the profile information
                    below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  aria-label="Close edit form"
                  className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={22} />
                </button>
              </div>

              {editError && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300"
                >
                  {editError}
                </div>
              )}

              <form
                onSubmit={handleUpdate}
                className="mt-7 grid gap-5 sm:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="edit-name"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Tutor name
                  </label>

                  <input
                    id="edit-name"
                    name="name"
                    type="text"
                    required
                    value={editForm.name}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-language"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Language
                  </label>

                  <input
                    id="edit-language"
                    name="language"
                    type="text"
                    required
                    value={editForm.language}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-image"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Profile image URL
                  </label>

                  <input
                    id="edit-image"
                    name="image"
                    type="url"
                    required
                    value={editForm.image}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-price"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Session price
                  </label>

                  <input
                    id="edit-price"
                    name="price"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={editForm.price}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-review"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Rating
                  </label>

                  <input
                    id="edit-review"
                    name="review"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    required
                    value={editForm.review}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-slots"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Available sessions
                  </label>

                  <input
                    id="edit-slots"
                    name="availableSlots"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editForm.availableSlots}
                    onChange={handleEditChange}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-description"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    About the tutor
                  </label>

                  <textarea
                    id="edit-description"
                    name="description"
                    rows="5"
                    required
                    minLength="20"
                    value={editForm.description}
                    onChange={handleEditChange}
                    className="w-full resize-none rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    disabled={saving}
                    className="rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                        Saving
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Save changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deletingTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl dark:bg-slate-900">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <AlertTriangle size={26} />
            </span>

            <h2 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
              Delete this tutor?
            </h2>

            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
              {deletingTutor.name} will be removed
              permanently. This action cannot be
              undone.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300"
              >
                {deleteError}
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Keep tutor
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-6 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Deleting
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Delete tutor
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyTutors;