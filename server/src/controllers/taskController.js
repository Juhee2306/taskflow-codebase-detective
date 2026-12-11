import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";

async function getAccessibleProjectIds(userId) {
  return Project.find({ $or: [{ owner: userId }, { members: userId }] }).distinct("_id");
}

async function findAccessibleTask(taskId, userId) {
  const projectIds = await getAccessibleProjectIds(userId);
  return Task.findOne({ _id: taskId, project: { $in: projectIds } });
}

export async function listTasks(req, res) {
  const projectIds = await getAccessibleProjectIds(req.user._id);
  if (req.query.project && !projectIds.some((id) => id.toString() === req.query.project)) {
    return res.status(404).json({ message: "Project not found" });
  }
  const filter = { project: req.query.project ? req.query.project : { $in: projectIds } };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };

  const tasks = await Task.find(filter)
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .populate("project", "name")
    .sort({ createdAt: -1 });
  res.json(tasks);
}

export async function createTask(req, res) {
  const { title, description, project, assignee, priority, dueDate } = req.body;
  if (!title || !project) return res.status(400).json({ message: "Title and project are required" });
  const accessibleProject = await Project.findOne({
    _id: project,
    $or: [{ owner: req.user._id }, { members: req.user._id }]
  });
  if (!accessibleProject) return res.status(404).json({ message: "Project not found" });
  const task = await Task.create({ title, description, project, assignee, priority, dueDate, createdBy: req.user._id });
  res.status(201).json(task);
}

export async function updateTask(req, res) {
  const projectIds = await getAccessibleProjectIds(req.user._id);
  if (req.body.project && !projectIds.some((id) => id.toString() === String(req.body.project))) {
    return res.status(404).json({ message: "Task not found" });
  }
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, project: { $in: projectIds } },
    req.body,
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}

export async function deleteTask(req, res) {
  const projectIds = await getAccessibleProjectIds(req.user._id);
  const task = await Task.findOneAndDelete({ _id: req.params.id, project: { $in: projectIds } });
  if (!task) return res.status(404).json({ message: "Task not found" });
  await Comment.deleteMany({ task: task._id });
  res.json({ message: "Task deleted" });
}

export async function addComment(req, res) {
  const task = await findAccessibleTask(req.params.id, req.user._id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const { body } = req.body;
  if (!body?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
  const comment = await Comment.create({ task: req.params.id, author: req.user._id, body });
  res.status(201).json(comment);
}

export async function getComments(req, res) {
  const task = await findAccessibleTask(req.params.id, req.user._id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const comments = await Comment.find({ task: req.params.id })
    .populate("author", "name")
    .sort({ createdAt: 1 });
  res.json(comments);
}
