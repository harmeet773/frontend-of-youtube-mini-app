import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch , useSelector} from 'react-redux';

import { setBackendUrl } from "./features/harmeetsYoutubeSlice";
const CheckBackendConnectivity = ({setBackendStatus}) => {
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  // Use only 1 environment variable: VITE_BACKEND_URL
  // If not set, defaults to http://localhost:3000 on localhost, or empty string on production
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (isLocal ? "http://localhost:3000" : "https://backend-of-youtube-mini-app-1.onrender.com");

  const dispatch = useDispatch();
  const [status, setStatus] = useState("checking");

  const YT_BACKEND_URL = useSelector((state) => state.harmeetsYoutube.YT_BACKEND_URL);
  console.log(YT_BACKEND_URL , "is backend url");

  const checkBackend = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/serverStatus`, {
        timeout: 3000,
      });
      if (res.data?.status === "ok" || res.data?.message === "Server is running") {
        setBackendStatus(true);
        setStatus("live");
        dispatch(setBackendUrl(BACKEND_URL));
        return;
      }
    } catch (e) {console.log("error is", e);}

    setStatus("down");
  };

  useEffect(() => {
    checkBackend();    
    console.log("useEffect ran");
  }, []);

  // 🚫 Do not render anything if backend is live
  if (status === "live") { return null;}

  const statusStyles = {
    down: { color: "red" },
    checking: { color: "orange" },
  
  };

  return (
    <div>
      <h4>
        Backend Status:{" "}
        <span style={statusStyles[status]}>
          {status.toUpperCase()}
        </span>
      </h4>
    </div>
  );
};

export default CheckBackendConnectivity;
