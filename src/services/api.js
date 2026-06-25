// const api = axios.create({
//   baseURL: "https://jsonplaceholder.typicode.com",
// });
import axios from "axios";

export const productApi = axios.create({
  baseURL: "https://fakestoreapi.com",
});

export const userApi = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
});