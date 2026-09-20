// Backend base URL — in dev, proxy or localhost:4000; in production, relative URL if same domain or custom API URL
const BASE_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

export { BASE_URL };
