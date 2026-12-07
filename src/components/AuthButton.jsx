import { useAuth } from "../context/AuthContext.jsx";

export default function AuthButton() {
  const { user, initialising, error, signInWithGoogle, signOutUser } = useAuth();

  if (initialising) {
    return (
      <span
        className="loading loading-spinner loading-sm text-white"
        aria-label="Checking sign-in status"
      ></span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {user ? (
        <div className="flex items-center gap-2">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-6 w-6 rounded-full"
              referrerPolicy="no-referrer"
            />
          ) : null}

          <span className="max-w-28 truncate text-sm">
            {user.displayName || user.email}
          </span>

          <button
            type="button"
            className="btn btn-sm border-0 btn-ghost text-white hover:bg-white/10"
            onClick={signOutUser}
          >
            Sign out
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-sm border-0 bg-white text-secondary hover:bg-white/90 sm:btn-md"
          onClick={signInWithGoogle}
        >
          Sign in with Google
        </button>
      )}

      {error ? (
        <p role="alert" className="max-w-72 text-right text-xs text-warning">
          {error}
        </p>
      ) : null}
    </div>
  );
}
