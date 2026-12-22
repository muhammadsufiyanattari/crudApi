import { Alert, Button, Input, Modal } from "antd";
import React, { useState } from "react";
import { PostServices } from "../services/PostService";

function CreatePost({ getPostsFunction }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const createPostHandler = () => {
    setError("");
    if (!title.trim() || !author.trim() || !content.trim()) {
      setError("All fields are required");
      return;
    }
    setLoading(true);
    const payload = {
      post_title: title,
      post_author: author,
      post_content: content,
      post_status: "PUBLISH",
      post_date: new Date().toLocaleDateString("en-GB"),
      post_tags: "default",
      post_category_id: 259,
    };

    PostServices.createPost(payload)
      .then(() => {
        setTitle("");
        setAuthor("");
        setContent("");
        setOpen(false);
        getPostsFunction();
      })
      .catch((error) => setError(error?.response?.data?.message || error.message || "Could not create the post"))
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <Button type="primary" onClick={() => setOpen(true)}>
        Create Post
      </Button>
      <Modal
        title="Create Post"
        open={open}
        onCancel={() => setOpen(false)}
        okText="Save"
        onOk={createPostHandler}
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

export default CreatePost;
