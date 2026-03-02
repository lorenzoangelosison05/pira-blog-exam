const express = require("express");
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/post/:postId", requireAuth, async (req, res) => {
  try {
    // add
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing fields." });

    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    const comment = await Comment.create({ post: post._id, author: req.user.id, text });
    const populated = await Comment.findById(comment._id).populate("author", "username role");

    return res.status(201).json({ message: "Comment added.", comment: populated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    // delete
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: "Comment not found." });

    const isOwner = comment.author.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ error: "Forbidden." });

    await Comment.deleteOne({ _id: comment._id });
    return res.json({ message: "Comment deleted." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
