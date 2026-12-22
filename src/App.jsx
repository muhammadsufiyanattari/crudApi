import "./App.css";
import {
  Alert,
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Input,
  Popconfirm,
  Space,
  Table,
  Tag,
  Typography,
  theme,
} from "antd";
import CreatePost from "./components/CreatePost";
import { useEffect, useState } from "react";
import { PostServices } from "./services/PostService";
import EditPost from "./components/EditPost";

function App() {
  const [postData, setPostData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editPost, setEditPost] = useState(null);
  const [search, setSearch] = useState("");

  const getPostsFunction = () => {
    setLoading(true);
    PostServices.getPosts()
      .then((data) => {
        setPostData(data.results);
        setLoading(false);
      })
      .catch((requestError) => {
        console.error(requestError);
        setError(requestError?.response?.data?.message || requestError.message || "Could not load posts");
        setLoading(false);
      });
  };

  useEffect(() => {
    PostServices.getPosts()
      .then((data) => setPostData(data.results))
      .catch((requestError) => {
        console.error(requestError);
        setError(requestError?.response?.data?.message || requestError.message || "Could not load posts");
      })
      .finally(() => setLoading(false));
  }, []);

  const deletePostHandler = (postId) => {
    setLoading(true);
    setError("");
    PostServices.deletePostById(postId)
      .then(() => {
        getPostsFunction();
      })
      .catch((error) => {
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const columns = [
    {
      title: "Post Id",
      dataIndex: "id",
      width: 90,
      render: (id) => <span className="post-id">#{id}</span>,
    },
    {
      title: "Author",
      dataIndex: "post_author",
      render: (author) => (
        <Space size="small">
          <Avatar size="small" className="author-avatar">
            {(author || "?").charAt(0).toUpperCase()}
          </Avatar>
          <span>{author || "Unknown"}</span>
        </Space>
      ),
    },
    {
      title: "Title",
      dataIndex: "post_title",
      ellipsis: true,
      render: (title) => <strong className="post-title">{title}</strong>,
    },
    {
      title: "Status",
      dataIndex: "post_status",
      width: 110,
      render: (status) => (
        <Tag color={status === "PUBLISH" ? "green" : "default"}>
          {status || "DRAFT"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      width: 170,
      align: "right",
      render: (_, singleData) => (
        <Space size="small">
          <Button
            size="small"
            onClick={() => {
              setEditPost(singleData);
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete this post?"
            description="This action cannot be undone."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => deletePostHandler(singleData.id)}
          >
            <Button size="small" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const normalizedSearch = search.trim().toLowerCase();
  const filteredPosts = normalizedSearch
    ? postData.filter((post) =>
        [post.post_title, post.post_author, post.post_content]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      )
    : postData;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#4f46e5",
          borderRadius: 10,
          fontFamily: "Inter, Segoe UI, sans-serif",
        },
      }}
    >
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">P</div>
            <span>Postly</span>
          </div>
          <nav className="nav-list" aria-label="Main navigation">
            <button className="nav-item active" type="button">
              <span className="nav-icon">▦</span>
              Dashboard
            </button>
            <button className="nav-item" type="button">
              <span className="nav-icon">▤</span>
              Posts
            </button>
            <button className="nav-item" type="button">
              <span className="nav-icon">◎</span>
              Authors
            </button>
          </nav>
          <div className="sidebar-profile">
            <Avatar className="profile-avatar">AD</Avatar>
            <div>
              <strong>Admin</strong>
              <span>Workspace</span>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <div>
              <Typography.Text className="eyebrow">WORKSPACE</Typography.Text>
              <Typography.Title level={2}>Posts Dashboard</Typography.Title>
            </div>
            <CreatePost getPostsFunction={getPostsFunction} />
          </header>

          <section className="stats-grid" aria-label="Post summary">
            <Card className="stat-card" bordered={false}>
              <span className="stat-label">Total posts</span>
              <strong className="stat-value">{postData.length}</strong>
              <span className="stat-note">Across all categories</span>
            </Card>
            <Card className="stat-card" bordered={false}>
              <span className="stat-label">Published</span>
              <strong className="stat-value">
                {postData.filter((post) => post.post_status === "PUBLISH").length}
              </strong>
              <span className="stat-note positive">Ready to read</span>
            </Card>
            <Card className="stat-card" bordered={false}>
              <span className="stat-label">Authors</span>
              <strong className="stat-value">
                {new Set(postData.map((post) => post.post_author).filter(Boolean)).size}
              </strong>
              <span className="stat-note">Active contributors</span>
            </Card>
          </section>

          {error && (
            <Alert
              className="error-alert"
              type="error"
              title={error}
              showIcon
              action={
                <Button size="small" onClick={getPostsFunction} loading={loading}>
                  Retry
                </Button>
              }
            />
          )}

          <Card className="posts-card" bordered={false}>
            <div className="table-toolbar">
              <div>
                <Typography.Title level={4}>All posts</Typography.Title>
                <Typography.Text type="secondary">
                  {filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"}
                </Typography.Text>
              </div>
              <Input
                className="search-input"
                allowClear
                placeholder="Search posts..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {editPost && (
              <EditPost
                editPost={editPost}
                onCancel={() => setEditPost(null)}
                getPostsFunction={getPostsFunction}
              />
            )}
            <Table
              rowKey="id"
              dataSource={filteredPosts}
              columns={columns}
              loading={loading}
              pagination={{ pageSize: 8, showSizeChanger: false }}
              scroll={{ x: 760 }}
            />
          </Card>
        </main>
      </div>
    </ConfigProvider>
  );
}

export default App;
