import {
  CalendarDays,
  LoaderCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useState,
} from 'react';
import TutorCard from '../../components/tutors/TutorCard';
import API_BASE_URL from '../../config/api';

const initialFilters = {
  search: '',
  startDate: '',
  endDate: '',
  sort: 'latest',
};

function Tutors() {
  const [filterValues, setFilterValues] =
    useState(initialFilters);

  const [activeFilters, setActiveFilters] =
    useState(initialFilters);

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] =
    useState(true);
  const [errorMessage, setErrorMessage] =
    useState('');
  const [
    filterErrorMessage,
    setFilterErrorMessage,
  ] = useState('');

  useEffect(() => {
    document.title = 'Find Tutors | MediQueue';
  }, []);

  const loadTutors = useCallback(
    async (signal) => {
      setLoading(true);
      setErrorMessage('');

      try {
        const parameters =
          new URLSearchParams();

        if (activeFilters.search.trim()) {
          parameters.set(
            'search',
            activeFilters.search.trim()
          );
        }

        if (activeFilters.startDate) {
          parameters.set(
            'startDate',
            activeFilters.startDate
          );
        }

        if (activeFilters.endDate) {
          parameters.set(
            'endDate',
            activeFilters.endDate
          );
        }

        parameters.set(
          'sort',
          activeFilters.sort
        );

        const queryString =
          parameters.toString();

        const response = await fetch(
          `${API_BASE_URL}/api/tutors${
            queryString
              ? `?${queryString}`
              : ''
          }`,
          { signal }
        );

        const responseData =
          await response.json();

        if (!response.ok) {
          throw new Error(
            responseData.message ||
              'The tutors could not be loaded.'
          );
        }

        setTutors(responseData.tutors || []);
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }

        setTutors([]);
        setErrorMessage(
          error.message ||
            'Something went wrong while loading tutors.'
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [activeFilters]
  );

  useEffect(() => {
    const controller =
      new AbortController();

    loadTutors(controller.signal);

    return () => controller.abort();
  }, [loadTutors]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilterValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));

    setFilterErrorMessage('');
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();

    if (
      filterValues.startDate &&
      filterValues.endDate &&
      filterValues.startDate >
        filterValues.endDate
    ) {
      setFilterErrorMessage(
        'The ending date must be the same as or later than the starting date.'
      );
      return;
    }

    setFilterErrorMessage('');
    setActiveFilters({
      ...filterValues,
      search: filterValues.search.trim(),
    });
  };

  const handleResetFilters = () => {
    setFilterValues(initialFilters);
    setActiveFilters(initialFilters);
    setFilterErrorMessage('');
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            Personal guidance
          </p>

          <h1 className="text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            Find your ideal tutor
          </h1>

          <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
            Search by tutor name and narrow the
            results by date to find a suitable
            learning opportunity.
          </p>
        </div>

        <form
          onSubmit={handleFilterSubmit}
          className="mb-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal
              size={20}
              className="text-emerald-700 dark:text-emerald-400"
            />

            <h2 className="font-bold text-slate-950 dark:text-white">
              Refine your search
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 lg:col-span-2">
              Tutor name

              <div className="relative mt-2">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  name="search"
                  value={filterValues.search}
                  onChange={handleFilterChange}
                  placeholder="Search by name"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                />
              </div>
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Starting date

              <div className="relative mt-2">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  name="startDate"
                  value={
                    filterValues.startDate
                  }
                  onChange={handleFilterChange}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                />
              </div>
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Ending date

              <div className="relative mt-2">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  name="endDate"
                  value={filterValues.endDate}
                  onChange={handleFilterChange}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                />
              </div>
            </label>

            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:col-span-2 lg:col-span-1">
              Result order

              <select
                name="sort"
                value={filterValues.sort}
                onChange={handleFilterChange}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
              >
                <option value="latest">
                  Latest first
                </option>

                <option value="oldest">
                  Oldest first
                </option>
              </select>
            </label>

            <div className="flex items-end gap-3 md:col-span-2 lg:col-span-3">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:flex-none"
              >
                <Search size={18} />
                Search tutors
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 sm:flex-none"
              >
                <RotateCcw size={18} />
                Reset
              </button>
            </div>
          </div>

          {filterErrorMessage && (
            <p
              role="alert"
              className="mt-4 text-sm font-medium text-red-600 dark:text-red-400"
            >
              {filterErrorMessage}
            </p>
          )}
        </form>

        {loading && (
          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300"
          >
            <LoaderCircle
              size={34}
              className="animate-spin text-emerald-700 dark:text-emerald-400"
            />

            <p>Finding available tutors...</p>
          </div>
        )}

        {!loading && errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {!loading &&
          !errorMessage &&
          tutors.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                No tutors found
              </h2>

              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Try another name or adjust the
                selected date range.
              </p>
            </div>
          )}

        {!loading &&
          !errorMessage &&
          tutors.length > 0 && (
            <>
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {tutors.length}{' '}
                  {tutors.length === 1
                    ? 'tutor'
                    : 'tutors'}{' '}
                  found
                </p>
              </div>

              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {tutors.map((tutor) => (
                  <TutorCard
                    key={tutor._id}
                    tutor={tutor}
                  />
                ))}
              </div>
            </>
          )}
      </section>
    </main>
  );
}

export default Tutors;