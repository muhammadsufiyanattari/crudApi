import axios from "axios";

const START_API_URL = "http://127.0.0.1:3001/api";

const POST_API_ENDPOINTS = {
  GET_POST: `${START_API_URL}/posts`, //'http://127.0.0.1:3001/api/posts'
  CREATE_POST: `${START_API_URL}/posts`,
  DELETE_POST_BY_ID: `${START_API_URL}/posts/:postId`,
  UPDATE_POST_BY_ID: `${START_API_URL}/posts/:postId`,
};

const getPosts = () => {
  return axios
    .get(POST_API_ENDPOINTS.GET_POST)
    .then((response) => response.data);
};
// const createPost = (payload) => {
//   return fetch(POST_API_ENDPOINTS.CREATE_POST, {
//     method: "POST",
//     heders: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify,
//   }).then((response) => response.data);
// };

const createPost = (payload) => {
  return axios
    .post(POST_API_ENDPOINTS.CREATE_POST, payload)
    .then((response) => response.data);
};

const deletePostById = (postId = "") => {
  return axios
    .delete(POST_API_ENDPOINTS.DELETE_POST_BY_ID.replace(":postId", postId))
    .then((res) => res.data);
};

const updatePostById = (postId = "", payload) => {
  return axios
    .put(
      POST_API_ENDPOINTS.UPDATE_POST_BY_ID.replace(":postId", postId),
      payload,
    )
    .then((res) => res.data);
};

export const PostServices = {
  getPosts,
  createPost,
  deletePostById,
  updatePostById,
};
