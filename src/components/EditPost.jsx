import { Alert, Input, Modal } from "antd";
import React, { useState } from "react";
import { PostServices } from "../services/PostService";

function EditPost({ getPostsFunction, onCancel, editPost }) {
  const [title, setTitle] = useState(editPost.post_title);
  const [author, setAuthor] = useState(editPost.post_author);
  const [content, setContent] = useState(editPost.post_content);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const EditPostHandler = () => {
    setError("");
    if (!title.trim() || !author.trim() || !content.trim()) {
      setError("All fields are required");
      return;
    }
    setLoading(true);
    const payload = {
      ...editPost,
      post_title: title,
      post_author: author,
      post_content: content,
    };

    PostServices.updatePostById(editPost.id, payload)
      .then(() => {
        onCancel();
        getPostsFunction();
      })
      .catch((error) => setError(error?.response?.data?.message || error.message || "Could not update the post"))
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <Modal
        title="Edit Post"
        open={true}
        onCancel={onCancel}
        okText="Save"
        onOk={EditPostHandler}
        confirmLoading={loading}
      >
        {error && <Alert type="error" title={error} />}
        <p>Post Title</p>
        <Input
          aria-label="Post Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <p>Post Author</p>
        <Input
          aria-label="Post Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <p>Post Content</p>
        <Input.TextArea
          aria-label="Post Content"
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </Modal>
    </div>
  );
}

export default EditPost;
