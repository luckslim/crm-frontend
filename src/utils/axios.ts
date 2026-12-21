import axios from "axios";

export const Axios = axios.create({
  baseURL: "https://crm-api-infra-by-nestjs.onrender.com",
  timeout: 50000,
  headers: { "X-Custom-Header": "foobar" },
});

// https://crm-api-infra-by-nestjs.onrender.com
// http://localhost:3333
