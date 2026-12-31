import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from 'react-redux';

import { setBackendUrl } from "./features/harmeetsYoutubeSlice";

const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Use only 1 environment variable: VITE_BACKEND_URL
// If not set, defaults to http://localhost:3000 on localhost, or the Render URL on production
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (isLocal ? "http://localhost:3000" : "https://backend-of-youtube-mini-app-1.onrender.com");

// The backend is on Render's free tier, which sleeps when idle and can take
// about a minute to wake up. So keep trying for a while before showing an error.
const REQUEST_TIMEOUT_MS = 10000;
const RETRY_DELAY_MS = 2000;
const SHOW_WAKING_AFTER_MS = 3000;
const GIVE_UP_AFTER_MS = 120000;

const CheckBackendConnectivity = ({ setBackendStatus }) => {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const startedAt = Date.now();
    let retryTimer;

    const wakingTimer = setTimeout(() => setStatus("waking"), SHOW_WAKING_AFTER_MS);

    const checkBackend = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/serverStatus`, {
          timeout: REQUEST_TIMEOUT_MS,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (res.data?.status === "ok" || res.data?.message === "Server is running") {
          clearTimeout(wakingTimer);
          dispatch(setBackendUrl(BACKEND_URL));
          setBackendStatus(true);
          setStatus("live");
          return;
        }
      } catch (e) {
        if (controller.signal.aborted) return;
        console.log("backend not ready yet:", e.message);
      }

      if (Date.now() - startedAt >= GIVE_UP_AFTER_MS) {
        clearTimeout(wakingTimer);
        setStatus("down");
        return;
      }
      retryTimer = setTimeout(checkBackend, RETRY_DELAY_MS);
    };

    checkBackend();

    return () => {
      controller.abort();
      clearTimeout(wakingTimer);
      clearTimeout(retryTimer);
    };
  }, [attempt, dispatch, setBackendStatus]);

  const tryAgain = () => {
    setStatus("checking");
    setAttempt((n) => n + 1);
  };

  // Do not render anything if backend is live
  if (status === "live") { return null; }

  if (status === "down") {
    return (
      <div role="alert">
        <h4>The server is not responding right now.</h4>
        <button type="button" onClick={tryAgain}>Try again</button>
      </div>
    );
  }

  return (
    <div role="status">
      <h4>{status === "waking" ? "Waking up the server, please wait..." : "Loading..."}</h4>
      {status === "waking" && (
        <p>This app uses free hosting, so the first visit can take about a minute.</p>
      )}
    </div>
  );
};

export default CheckBackendConnectivity;
