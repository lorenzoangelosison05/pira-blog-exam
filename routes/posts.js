const express = require("express");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // all
    const posts = await Post.find()
      .populate("author", "username role")
      .sort({ createdAt: -1 });

    return res.json({ posts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    // single
    const post = await Post.findById(req.params.id).populate("author", "username role");
    if (!post) return res.status(404).json({ error: "Post not found." });

    const comments = await Comment.find({ post: post._id })
      .populate("author", "username role")
      .sort({ createdAt: -1 });

    return res.json({ post, comments });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    // create
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: "Missing fields." });

    const post = await Post.create({ title, content, author: req.user.id });
    const populated = await Post.findById(post._id).populate("author", "username role");

    return res.status(201).json({ message: "Post created.", post: populated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    // update
    const { title, content } = req.body;

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found." });

    const isOwner = post.author.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ error: "Forbidden." });

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;

    await post.save();
    const populated = await Post.findById(post._id).populate("author", "username role");

    return res.json({ message: "Post updated.", post: populated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    // delete
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found." });

    const isOwner = post.author.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ error: "Forbidden." });

    await Comment.deleteMany({ post: post._id });
    await Post.deleteOne({ _id: post._id });

    return res.json({ message: "Post deleted." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
