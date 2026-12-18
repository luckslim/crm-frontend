import axios from "axios";

export const Axios = axios.create({
  baseURL: "http://localhost:3333",
  timeout: 50000,
  headers: {'X-Custom-Header': 'foobar'}
});

// https://crm-api-infra-by-nestjs.onrender.com