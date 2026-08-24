import {
  ArrowLeft,
  Home,
  Search,
  TriangleAlert,
} from 'lucide-react';
import { useEffect } from 'react';
import {
  isRouteErrorResponse,
  Link,
  useRouteError,
} from 'react-router';

function ErrorPage() {
  const routeError = useRouteError();

  const status = isRouteErrorResponse(
    routeError
  )
    ? routeError.status
    : routeError
      ? 500
      : 404;

  const isNotFound = status === 404;

  const title = isNotFound
    ? 'Page not found'
    : 'Something went wrong';

  const message = isNotFound
    ? 'The page you are looking for may have been moved, removed, or never existed.'
    : 'We could not open this page right now. Please return home and try again.';

  useEffect(() => {
    document.title = `${status} ${title} | MediQueue`;
  }, [status, title]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-16 dark:bg-slate-950 sm:px-6">
      <section className="w-full max-w-3xl text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          {isNotFound ? (
            <Search size={42} />
          ) : (
            <TriangleAlert size={42} />
          )}
        </div>

        <p className="mt-8 text-7xl font-black tracking-tight text-emerald-700 dark:text-emerald-400 sm:text-8xl">
          {status}
        </p>

        <h1 className="mt-5 text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
          {title}
        </h1>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600 dark:text-slate-300">
          {message}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Home size={18} />
            Return home
          </Link>

          <Link
            to="/tutors"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
          >
            <ArrowLeft size={18} />
            Browse tutors
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ErrorPage;